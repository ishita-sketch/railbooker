from fastapi import APIRouter, Depends

from app.common.auth import require_internal_token
from app.waitlist.model import predict_waitlist
from app.waitlist.schemas import WaitlistPredictionRequest, WaitlistPredictionResponse

router = APIRouter(prefix="/predict", tags=["AI Waitlist Confirmation Prediction"])


@router.post("/waitlist", response_model=WaitlistPredictionResponse, dependencies=[Depends(require_internal_token)])
async def predict_waitlist_endpoint(request: WaitlistPredictionRequest) -> WaitlistPredictionResponse:
    return predict_waitlist(request)
