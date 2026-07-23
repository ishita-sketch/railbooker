from pydantic import BaseModel, Field


class WaitlistPredictionRequest(BaseModel):
    wl_position: int = Field(..., gt=0, description="Current waitlist number, e.g. 18 for 'WL 18'.")
    quota_type: str = Field(..., description="GENERAL | TATKAL | LADIES | SENIOR_CITIZEN | PREMIUM_TATKAL")
    coach_type: str = Field(..., description="SLEEPER | THIRD_AC | SECOND_AC | FIRST_AC | CHAIR_CAR")
    days_before_departure_at_booking: int = Field(..., ge=0, le=120)
    total_seats_in_class: int = Field(default=72, gt=0)
    journey_date: str = Field(..., description="ISO date, used to detect festival-season demand.")


class WaitlistPredictionResponse(BaseModel):
    confirmation_probability: float = Field(..., description="0-1")
    confidence_level: str = Field(..., description="LOW | MEDIUM | HIGH")
    expected_confirmation_days_before_departure: float | None
    reasoning: str
