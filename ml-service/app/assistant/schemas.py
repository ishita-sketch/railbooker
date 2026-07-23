from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    session_id: str = Field(..., description="Stable id for this conversation (e.g. the user's id or a browser session id).")
    message: str = Field(..., min_length=1, max_length=1000)
    today: str | None = Field(default=None, description="ISO date for resolving relative dates like 'tomorrow'. Defaults to server date.")


class ExtractedTravelParams(BaseModel):
    source_station_code: str | None = None
    destination_station_code: str | None = None
    journey_date: str | None = None
    budget_max: float | None = None
    preference: str | None = None
    arrive_before: str | None = None


class ChatResponse(BaseModel):
    session_id: str
    reply: str
    extracted_params: ExtractedTravelParams
    trains_considered: int
    provider: str
