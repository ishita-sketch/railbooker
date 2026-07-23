import logging
from datetime import date, datetime
from functools import lru_cache

import joblib
import pandas as pd

from app.common.exceptions import ModelNotTrainedError
from app.config import get_settings
from app.delay.schemas import DelayPredictionRequest, DelayPredictionResponse

logger = logging.getLogger(__name__)

FESTIVAL_MONTHS = {3, 10, 11}
MONSOON_MONTHS = {6, 7, 8, 9}


@lru_cache
def _load_artifact() -> dict:
    settings = get_settings()
    try:
        return joblib.load(settings.DELAY_MODEL_PATH)
    except FileNotFoundError as exc:
        raise ModelNotTrainedError("Delay prediction model artifact not found. Has the ml-service image finished training?") from exc


def _build_feature_row(req: DelayPredictionRequest) -> tuple[pd.DataFrame, dict]:
    try:
        journey_date = datetime.strptime(req.journey_date, "%Y-%m-%d").date()
    except ValueError as exc:
        raise ValueError(f"journey_date must be YYYY-MM-DD, got '{req.journey_date}'") from exc

    day_of_week = journey_date.weekday()
    month = journey_date.month
    flags = {
        "is_festival_period": int(month in FESTIVAL_MONTHS),
        "is_monsoon": int(month in MONSOON_MONTHS),
        "is_weekend": int(day_of_week >= 5),
        "is_night_departure": int(req.departure_hour >= 22 or req.departure_hour <= 5),
    }

    row = pd.DataFrame(
        [
            {
                "train_type": req.train_type.upper(),
                "distance_km": req.distance_km,
                "day_of_week": day_of_week,
                "month": month,
                "departure_hour": req.departure_hour,
                "historical_avg_delay": req.historical_avg_delay,
                **flags,
            }
        ]
    )
    return row, flags


def _build_explanation(flags: dict, importances: dict, predicted: float) -> str:
    reasons = []
    if flags["is_festival_period"]:
        reasons.append("festival-season congestion")
    if flags["is_monsoon"]:
        reasons.append("monsoon-season disruption risk")
    if flags["is_weekend"]:
        reasons.append("weekend travel demand")
    if flags["is_night_departure"]:
        reasons.append("late-night/early-morning scheduling slack")

    top_factors = sorted(importances.items(), key=lambda kv: -kv[1])[:3]
    factor_names = ", ".join(name.replace("_", " ") for name, _ in top_factors)

    if predicted < 10:
        headline = "This train is predicted to run close to schedule."
    elif predicted < 30:
        headline = "A moderate delay is predicted for this journey."
    else:
        headline = "A significant delay is predicted for this journey."

    reason_text = f" Contributing factors: {', '.join(reasons)}." if reasons else ""
    return f"{headline}{reason_text} Model weighs {factor_names} most heavily for this train type and route."


def predict_delay(req: DelayPredictionRequest) -> DelayPredictionResponse:
    artifact = _load_artifact()
    row, flags = _build_feature_row(req)

    point = float(artifact["point_model"].predict(row)[0])
    lower = float(artifact["lower_model"].predict(row)[0])
    upper = float(artifact["upper_model"].predict(row)[0])

    point = max(0.0, point)
    lower = max(0.0, min(lower, point))
    upper = max(upper, point)

    interval_width = max(upper - lower, 1.0)
    # Narrower interval relative to the prediction => higher confidence. Purely a
    # heuristic derived from the quantile spread, not a calibrated probability.
    confidence_score = max(5.0, min(95.0, 100.0 - (interval_width / (point + 10.0)) * 40.0))

    explanation = _build_explanation(flags, artifact["feature_importances"], point)

    return DelayPredictionResponse(
        predicted_delay_minutes=round(point, 1),
        confidence_interval_minutes=(round(lower, 1), round(upper, 1)),
        confidence_score=round(confidence_score, 1),
        explanation=explanation,
    )
