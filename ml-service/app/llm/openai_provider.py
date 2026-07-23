import logging

import httpx

from app.common.exceptions import LlmProviderError
from app.config import get_settings
from app.llm.base import ChatMessage, LlmProvider, LlmResponse

logger = logging.getLogger(__name__)

OPENAI_API_BASE = "https://api.openai.com/v1"


class OpenAiProvider(LlmProvider):
    def __init__(self) -> None:
        self._settings = get_settings()
        if not self._settings.OPENAI_API_KEY:
            raise LlmProviderError("OPENAI_API_KEY is not configured.")

    async def generate(self, system_prompt: str, history: list[ChatMessage], user_message: str) -> LlmResponse:
        messages = [{"role": "system", "content": system_prompt}]
        messages += [{"role": m.role, "content": m.content} for m in history]
        messages.append({"role": "user", "content": user_message})

        payload = {
            "model": self._settings.OPENAI_MODEL,
            "messages": messages,
            "max_tokens": self._settings.LLM_MAX_OUTPUT_TOKENS,
            "temperature": 0.4,
        }
        headers = {"Authorization": f"Bearer {self._settings.OPENAI_API_KEY}"}

        try:
            async with httpx.AsyncClient(timeout=self._settings.LLM_REQUEST_TIMEOUT_SECONDS) as client:
                response = await client.post(f"{OPENAI_API_BASE}/chat/completions", headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
        except httpx.HTTPStatusError as exc:
            logger.error("OpenAI API error: %s - %s", exc.response.status_code, exc.response.text)
            raise LlmProviderError("The AI assistant provider returned an error.") from exc
        except httpx.HTTPError as exc:
            logger.error("OpenAI API request failed: %s", exc)
            raise LlmProviderError("Could not reach the AI assistant provider.") from exc

        try:
            text = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError) as exc:
            logger.error("Unexpected OpenAI response shape: %s", data)
            raise LlmProviderError("The AI assistant returned an unexpected response.") from exc

        return LlmResponse(text=text, provider="openai", model=self._settings.OPENAI_MODEL)
