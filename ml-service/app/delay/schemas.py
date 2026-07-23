from pydantic import BaseModel, Field


class DelayPredictionRequest(BaseModel):
    train_type: str = Field(..., description="RAJDHANI | SHATABDI | SUPERFAST | EXPRESS | PASSENGER")
    distance_km: int = Field(..., gt=0)
    journey_date: str = Field(..., description="ISO date, e.g. 2026-08-15")
    departure_hour: int = Field(..., ge=0, le=23)
    historical_avg_delay: float = Field(default=15.0, ge=0, description="Train's historical average delay in minutes, if known.")


class DelayPredictionResponse(BaseModel):
    predicted_delay_minutes: float
    confidence_interval_minutes: tuple[float, float]
    confidence_score: float = Field(..., description="0-100, higher = narrower/more certain interval")
    explanation: str
