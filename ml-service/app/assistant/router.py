import logging

from fastapi import APIRouter, Depends

from app.assistant.memory import ConversationMemory, get_conversation_memory
from app.assistant.schemas import ChatRequest, ChatResponse
from app.assistant.service import AssistantService
from app.common.auth import require_internal_token
from app.common.http_client import BackendClient, get_backend_client

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/assistant", tags=["AI Smart Travel Assistant"])


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(require_internal_token)])
async def chat(
    request: ChatRequest,
    memory: ConversationMemory = Depends(get_conversation_memory),
    backend_client: BackendClient = Depends(get_backend_client),
) -> ChatResponse:
    service = AssistantService(memory=memory, backend_client=backend_client)
    return await service.chat(request)


@router.delete("/chat/{session_id}", dependencies=[Depends(require_internal_token)])
async def clear_conversation(session_id: str, memory: ConversationMemory = Depends(get_conversation_memory)) -> dict:
    await memory.clear(session_id)
    return {"cleared": True, "session_id": session_id}
