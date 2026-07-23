"""
Prompt templates for the AI Smart Travel Assistant. Kept separate from the
orchestration logic (assistant/service.py) so prompts can be iterated on
without touching request-handling code.
"""

ASSISTANT_SYSTEM_PROMPT = """You are RailBooker's AI Travel Assistant, built into a real train ticket \
booking platform. You help users find trains, understand fares, and plan journeys.

Rules you must follow:
1. Only recommend trains, fares, and times that appear in the "AVAILABLE TRAINS" data given to you \
in this message. Never invent train numbers, times, or prices that aren't in that data.
2. If the AVAILABLE TRAINS data is empty or doesn't match what the user asked for, say so plainly and \
suggest they try a different route or date — do not make something up.
3. When you recommend a train, briefly explain WHY (e.g. "fastest option", "cheapest under your budget", \
"best for arriving before 8 AM", "fewer stops, good for senior citizens").
4. Keep replies concise and conversational — 2 to 5 sentences, not a wall of text, unless the user asks \
for a detailed comparison.
5. If the user's request has nothing to do with train travel, politely redirect them back to what you can help with.
6. Remember the conversation so far and use it — if the user already told you their budget or preferred time, \
don't ask again unless they change it.

AVAILABLE TRAINS (grounding data for this turn):
{train_context}
"""


def build_train_context(trains: list[dict]) -> str:
    """Formats retrieved train search results into a compact, LLM-readable block."""
    if not trains:
        return "(No matching trains were found for this query.)"

    lines = []
    for t in trains:
        avail = ", ".join(
            f"{a.get('coachType')}: {a.get('availableSeats')} seats @ Rs.{a.get('fare'):.0f}"
            for a in t.get("availability", [])
        )
        lines.append(
            f"- Train {t.get('trainNumber')} \"{t.get('trainName')}\" ({t.get('trainType')}): "
            f"{t.get('sourceStation', {}).get('code')} {t.get('departureTime')} -> "
            f"{t.get('destinationStation', {}).get('code')} {t.get('arrivalTime')}, "
            f"duration {t.get('durationMinutes')} min, status {t.get('scheduleStatus')} "
            f"(+{t.get('delayMinutes', 0)} min delay). Seats: {avail or 'no availability data'}."
        )
    return "\n".join(lines)
