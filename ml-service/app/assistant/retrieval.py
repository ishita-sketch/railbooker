"""
Retrieval step of the assistant's RAG-lite pipeline:

1. Extract structured travel parameters (source/destination/date/budget/preference)
   from the user's free-text message + conversation history using rule-based
   matching — NOT an LLM call. This is a deliberate cost/reliability trade-off:
   the assistant's domain is closed (~45 known major stations, simple date
   phrases), so a lightweight matcher handles it reliably without spending a
   second LLM call (and API rate-limit budget) on every single message. Only
   the final answer generation step (assistant/service.py) actually calls the LLM.
2. Use those parameters to call the backend's real train-search API.
3. Hand the *real* search results back to the assistant service, which grounds
   the final natural-language answer in them (see llm/prompts.py rule #1 —
   never invent trains that aren't in this retrieved data).

Once the station list grows beyond a small closed set, this should be swapped
for either a live "list stations" backend call + fuzzy matching library, or
folded back into the generation prompt itself.
"""

import logging
import re
from datetime import date, datetime, timedelta

from app.assistant.schemas import ExtractedTravelParams
from app.common.http_client import BackendClient
from app.llm.base import ChatMessage

logger = logging.getLogger(__name__)

# Mirrors V2__seed_data.sql and V3__expand_stations_and_trains.sql in the backend.
# Longer/more specific names are matched before their shorter substrings (e.g.
# "new delhi" before "delhi") — see _find_station_mentions below.
KNOWN_STATIONS: dict[str, list[str]] = {
    "NDLS": ["new delhi", "delhi"],
    "BCT": ["mumbai central", "mumbai"],
    "HWH": ["howrah junction", "howrah", "kolkata"],
    "MAS": ["chennai central", "chennai"],
    "SBC": ["bengaluru city", "bengaluru", "bangalore"],
    "PUNE": ["pune junction", "pune"],
    "JP": ["jaipur junction", "jaipur"],
    "ADI": ["ahmedabad junction", "ahmedabad"],
    "CNB": ["kanpur central", "kanpur"],
    "BPL": ["bhopal junction", "bhopal"],
    "LKO": ["lucknow charbagh", "lucknow"],
    "AGC": ["agra cantt", "agra"],
    "BSB": ["varanasi junction", "varanasi", "banaras"],
    "ASR": ["amritsar junction", "amritsar"],
    "LDH": ["ludhiana junction", "ludhiana"],
    "CDG": ["chandigarh"],
    "DDN": ["dehradun"],
    "HW": ["haridwar junction", "haridwar"],
    "JU": ["jodhpur junction", "jodhpur"],
    "UDZ": ["udaipur city", "udaipur"],
    "GWL": ["gwalior junction", "gwalior"],
    "INDB": ["indore junction", "indore"],
    "UJN": ["ujjain junction", "ujjain"],
    "BRC": ["vadodara junction", "vadodara", "baroda"],
    "ST": ["surat"],
    "NGP": ["nagpur junction", "nagpur"],
    "SC": ["secunderabad junction", "secunderabad", "hyderabad"],
    "CBE": ["coimbatore junction", "coimbatore"],
    "MDU": ["madurai junction", "madurai"],
    "TVC": ["thiruvananthapuram central", "thiruvananthapuram", "trivandrum"],
    "ERS": ["ernakulam junction", "ernakulam", "kochi", "cochin"],
    "MYS": ["mysuru junction", "mysuru", "mysore"],
    "BZA": ["vijayawada junction", "vijayawada"],
    "VSKP": ["visakhapatnam", "vizag"],
    "SDAH": ["sealdah"],
    "NJP": ["new jalpaiguri", "siliguri"],
    "BBS": ["bhubaneswar"],
    "PNBE": ["patna junction", "patna"],
    "DHN": ["dhanbad junction", "dhanbad"],
    "TATA": ["tatanagar junction", "tatanagar", "jamshedpur"],
    "RNC": ["ranchi"],
    "GHY": ["guwahati"],
    "JAT": ["jammu tawi", "jammu"],
}

_WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

_PREFERENCE_KEYWORDS = [
    "fastest", "quickest", "cheapest", "cheap", "budget", "less crowded", "least crowded",
    "senior citizen", "window seat", "lower berth", "family friendly", "direct", "non-stop",
]


def _find_station_mentions(text: str) -> list[tuple[int, str]]:
    """Returns [(position_in_text, station_code), ...] sorted by where they appear."""
    lowered = text.lower()
    matches: list[tuple[int, str]] = []
    seen_codes: set[str] = set()

    # Check longer names first across all stations so "new delhi" wins over "delhi".
    all_names = sorted(
        ((name, code) for code, names in KNOWN_STATIONS.items() for name in names),
        key=lambda pair: -len(pair[0]),
    )
    for name, code in all_names:
        if code in seen_codes:
            continue
        match = re.search(rf"\b{re.escape(name)}\b", lowered)
        if match:
            matches.append((match.start(), code))
            seen_codes.add(code)

    # Also allow bare station codes like "NDLS" (case-insensitive, word boundary).
    for code in KNOWN_STATIONS:
        if code in seen_codes:
            continue
        if re.search(rf"\b{code}\b", text.upper()):
            matches.append((text.upper().find(code), code))
            seen_codes.add(code)

    matches.sort(key=lambda m: m[0])
    return matches


def _extract_stations(current_message: str, history_text: str) -> tuple[str | None, str | None]:
    lowered = current_message.lower()

    # Prefer explicit "from X to Y" phrasing in the current message.
    from_match = re.search(r"from\s+([a-z\s]+?)\s+to\s+([a-z\s]+?)(?:[.,!?]|$)", lowered)
    if from_match:
        source_mentions = _find_station_mentions(from_match.group(1))
        dest_mentions = _find_station_mentions(from_match.group(2))
        if source_mentions and dest_mentions:
            return source_mentions[0][1], dest_mentions[0][1]

    mentions_current = _find_station_mentions(current_message)
    if len(mentions_current) >= 2:
        return mentions_current[0][1], mentions_current[1][1]

    # Only one (or zero) stations mentioned this turn — fill the gap from history so
    # multi-turn conversations ("trains to Mumbai" -> "I'm starting from Delhi") still work.
    mentions_history = _find_station_mentions(history_text)
    history_codes = [code for _, code in mentions_history]

    if len(mentions_current) == 1:
        current_code = mentions_current[0][1]
        # Heuristic: "to <station>" / "reach <station>" implies destination; otherwise source.
        is_destination = bool(re.search(rf"\b(to|reach|towards)\b[^.]*\b{current_code.lower()}\b", lowered)) or any(
            re.search(rf"\b(to|reach|towards)\b[^.]*{re.escape(name)}", lowered)
            for name in KNOWN_STATIONS[current_code]
        )
        fallback = next((c for c in reversed(history_codes) if c != current_code), None)
        if is_destination:
            return fallback, current_code
        return current_code, fallback

    if len(history_codes) >= 2:
        return history_codes[-2], history_codes[-1]
    return None, None


def _extract_date(text: str, today: date) -> str | None:
    lowered = text.lower()

    iso_match = re.search(r"\b(\d{4}-\d{2}-\d{2})\b", text)
    if iso_match:
        return iso_match.group(1)

    if "today" in lowered:
        return today.isoformat()
    if "tomorrow" in lowered:
        return (today + timedelta(days=1)).isoformat()
    if "day after tomorrow" in lowered:
        return (today + timedelta(days=2)).isoformat()

    for i, day_name in enumerate(_WEEKDAYS):
        if day_name in lowered:
            days_ahead = (i - today.weekday()) % 7
            days_ahead = days_ahead if days_ahead > 0 else 7  # always the *next* occurrence
            return (today + timedelta(days=days_ahead)).isoformat()

    return None


def _extract_budget(text: str) -> float | None:
    match = re.search(r"(?:under|below|within|budget of|less than)\s*(?:rs\.?|₹)?\s*(\d+(?:,\d{3})*)", text, re.IGNORECASE)
    if not match:
        match = re.search(r"(?:₹|rs\.?)\s*(\d+(?:,\d{3})*)", text, re.IGNORECASE)
    if match:
        try:
            return float(match.group(1).replace(",", ""))
        except ValueError:
            return None
    return None


def _extract_arrive_before(text: str) -> str | None:
    match = re.search(r"before\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?", text, re.IGNORECASE)
    if not match:
        return None
    hour = int(match.group(1))
    minute = int(match.group(2) or 0)
    meridiem = (match.group(3) or "").lower()
    if meridiem == "pm" and hour != 12:
        hour += 12
    if meridiem == "am" and hour == 12:
        hour = 0
    if 0 <= hour <= 23 and 0 <= minute <= 59:
        return f"{hour:02d}:{minute:02d}"
    return None


def _extract_preference(text: str) -> str | None:
    lowered = text.lower()
    found = [kw for kw in _PREFERENCE_KEYWORDS if kw in lowered]
    return ", ".join(found) if found else None


async def extract_travel_params(history: list[ChatMessage], user_message: str, today: str | None) -> ExtractedTravelParams:
    resolved_today = datetime.strptime(today, "%Y-%m-%d").date() if today else date.today()
    history_text = " ".join(m.content for m in history if m.role == "user")

    source_code, destination_code = _extract_stations(user_message, history_text)

    return ExtractedTravelParams(
        source_station_code=source_code,
        destination_station_code=destination_code,
        journey_date=_extract_date(user_message, resolved_today),
        budget_max=_extract_budget(user_message),
        preference=_extract_preference(user_message),
        arrive_before=_extract_arrive_before(user_message),
    )


async def retrieve_trains(backend_client: BackendClient, params: ExtractedTravelParams) -> list[dict]:
    if not params.source_station_code or not params.destination_station_code:
        return []

    journey_date = params.journey_date or (date.today() + timedelta(days=0)).isoformat()

    try:
        result = await backend_client.search_trains(
            source=params.source_station_code,
            destination=params.destination_station_code,
            journey_date=journey_date,
        )
    except Exception:
        logger.exception("Train retrieval failed for %s -> %s", params.source_station_code, params.destination_station_code)
        return []

    trains = result.get("content", []) if isinstance(result, dict) else []

    if params.budget_max:
        for t in trains:
            t["availability"] = [a for a in t.get("availability", []) if a.get("fare", 0) <= params.budget_max]

    return trains
