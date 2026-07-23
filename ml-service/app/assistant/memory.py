"""
Conversation memory for the AI assistant, backed by Redis (the same Redis
instance the Spring Boot backend already uses for caching) so memory survives
across ml-service restarts and works correctly if this service is ever scaled
to multiple replicas — an in-process dict would not.
"""

import json
import logging

import redis.asyncio as redis

from app.config import get_settings
from app.llm.base import ChatMessage

logger = logging.getLogger(__name__)

MAX_TURNS_REMEMBERED = 12  # keep prompts bounded; older turns are dropped, not summarized (future work)


class ConversationMemory:
    def __init__(self) -> None:
        settings = get_settings()
        self._redis = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, decode_responses=True)
        self._ttl = settings.CONVERSATION_TTL_SECONDS

    def _key(self, session_id: str) -> str:
        return f"ai:assistant:conversation:{session_id}"

    async def get_history(self, session_id: str) -> list[ChatMessage]:
        raw = await self._redis.get(self._key(session_id))
        if not raw:
            return []
        try:
            data = json.loads(raw)
            return [ChatMessage(role=m["role"], content=m["content"]) for m in data]
        except (json.JSONDecodeError, KeyError):
            logger.warning("Corrupt conversation memory for session %s; resetting.", session_id)
            return []

    async def append_turn(self, session_id: str, user_message: str, assistant_reply: str) -> None:
        history = await self.get_history(session_id)
        history.append(ChatMessage(role="user", content=user_message))
        history.append(ChatMessage(role="assistant", content=assistant_reply))
        history = history[-MAX_TURNS_REMEMBERED:]

        payload = json.dumps([{"role": m.role, "content": m.content} for m in history])
        await self._redis.set(self._key(session_id), payload, ex=self._ttl)

    async def clear(self, session_id: str) -> None:
        await self._redis.delete(self._key(session_id))


_memory: ConversationMemory | None = None


def get_conversation_memory() -> ConversationMemory:
    global _memory
    if _memory is None:
        _memory = ConversationMemory()
    return _memory
