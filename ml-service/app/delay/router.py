from fastapi import APIRouter, Depends

from app.common.auth import require_internal_token
from app.delay.model import predict_delay
from app.delay.schemas import DelayPredictionRequest, DelayPredictionResponse

router = APIRouter(prefix="/predict", tags=["AI Delay Prediction"])


@router.post("/delay", response_model=DelayPredictionResponse, dependencies=[Depends(require_internal_token)])
async def predict_delay_endpoint(request: DelayPredictionRequest) -> DelayPredictionResponse:
    return predict_delay(request)
