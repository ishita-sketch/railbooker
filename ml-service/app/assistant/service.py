import logging

from app.assistant.memory import ConversationMemory
from app.assistant.retrieval import extract_travel_params, retrieve_trains
from app.assistant.schemas import ChatRequest, ChatResponse
from app.common.http_client import BackendClient
from app.llm.factory import get_llm_provider
from app.llm.prompts import ASSISTANT_SYSTEM_PROMPT, build_train_context

logger = logging.getLogger(__name__)


class AssistantService:
    """
    Orchestrates one assistant turn:
      1. Load conversation memory for this session.
      2. Extract structured travel parameters from the message (LLM call #1).
      3. Retrieve real matching trains from the backend (grounding data).
      4. Generate the final natural-language reply, constrained to only the
         retrieved trains (LLM call #2).
      5. Persist the turn back into memory.
    """

    def __init__(self, memory: ConversationMemory, backend_client: BackendClient) -> None:
        self._memory = memory
        self._backend_client = backend_client

    async def chat(self, request: ChatRequest) -> ChatResponse:
        history = await self._memory.get_history(request.session_id)

        params = await extract_travel_params(history, request.message, request.today)
        trains = await retrieve_trains(self._backend_client, params)

        provider = get_llm_provider()
        system_prompt = ASSISTANT_SYSTEM_PROMPT.format(train_context=build_train_context(trains))
        llm_response = await provider.generate(system_prompt=system_prompt, history=history, user_message=request.message)

        await self._memory.append_turn(request.session_id, request.message, llm_response.text)

        return ChatResponse(
            session_id=request.session_id,
            reply=llm_response.text,
            extracted_params=params,
            trains_considered=len(trains),
            provider=llm_response.provider,
        )
