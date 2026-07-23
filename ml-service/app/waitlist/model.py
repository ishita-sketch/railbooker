from datetime import datetime
from functools import lru_cache

import joblib
import pandas as pd

from app.common.exceptions import ModelNotTrainedError
from app.config import get_settings
from app.waitlist.schemas import WaitlistPredictionRequest, WaitlistPredictionResponse

FESTIVAL_MONTHS = {3, 10, 11}


@lru_cache
def _load_artifact() -> dict:
    settings = get_settings()
    try:
        return joblib.load(settings.WAITLIST_MODEL_PATH)
    except FileNotFoundError as exc:
        raise ModelNotTrainedError("Waitlist prediction model artifact not found. Has the ml-service image finished training?") from exc


def _build_feature_row(req: WaitlistPredictionRequest) -> tuple[pd.DataFrame, bool]:
    try:
        month = datetime.strptime(req.journey_date, "%Y-%m-%d").month
    except ValueError as exc:
        raise ValueError(f"journey_date must be YYYY-MM-DD, got '{req.journey_date}'") from exc

    is_festival = month in FESTIVAL_MONTHS
    row = pd.DataFrame(
        [
            {
                "quota_type": req.quota_type.upper(),
                "coach_type": req.coach_type.upper(),
                "initial_wl_position": req.wl_position,
                "days_before_departure_at_booking": req.days_before_departure_at_booking,
                "total_seats_in_class": req.total_seats_in_class,
                "is_festival_period": int(is_festival),
            }
        ]
    )
    return row, is_festival


def _confidence_level(probability: float) -> str:
    # Distance from 0.5 (a coin-flip) determines how confident the model is either way.
    certainty = abs(probability - 0.5) * 2  # 0 (uncertain) -> 1 (certain)
    if certainty > 0.6:
        return "HIGH"
    if certainty > 0.3:
        return "MEDIUM"
    return "LOW"


def _build_reasoning(req: WaitlistPredictionRequest, probability: float, is_festival: bool) -> str:
    parts = []
    if req.wl_position <= 10:
        parts.append(f"WL {req.wl_position} is a low waitlist number, which historically confirms often")
    elif req.wl_position <= 40:
        parts.append(f"WL {req.wl_position} is a mid-range waitlist number with moderate confirmation odds")
    else:
        parts.append(f"WL {req.wl_position} is a high waitlist number, which historically confirms less often")

    if req.quota_type.upper() in {"TATKAL", "PREMIUM_TATKAL"}:
        parts.append("Tatkal quota waitlists tend to confirm less often than General quota")
    if is_festival:
        parts.append("festival-season demand typically reduces cancellations and confirmations")
    if req.coach_type.upper() in {"SLEEPER", "THIRD_AC"}:
        parts.append(f"{req.coach_type.title()} has higher seat churn than premium classes, which helps waitlist movement")

    probability_pct = f"{probability * 100:.0f}%"
    return f"Estimated {probability_pct} chance of confirmation. " + "; ".join(parts) + "."


def predict_waitlist(req: WaitlistPredictionRequest) -> WaitlistPredictionResponse:
    artifact = _load_artifact()
    row, is_festival = _build_feature_row(req)

    probability = float(artifact["classifier"].predict_proba(row)[0][1])
    confidence = _confidence_level(probability)
    reasoning = _build_reasoning(req, probability, is_festival)

    expected_days = None
    if probability >= 0.35:  # only worth reporting an ETA if confirmation is plausible
        expected_days = round(float(artifact["timing_model"].predict(row)[0]), 1)

    return WaitlistPredictionResponse(
        confirmation_probability=round(probability, 3),
        confidence_level=confidence,
        expected_confirmation_days_before_departure=expected_days,
        reasoning=reasoning,
    )
