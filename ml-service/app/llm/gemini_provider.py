import logging

import httpx

from app.common.exceptions import LlmProviderError
from app.config import get_settings
from app.llm.base import ChatMessage, LlmProvider, LlmResponse

logger = logging.getLogger(__name__)

GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"


class GeminiProvider(LlmProvider):
    def __init__(self) -> None:
        self._settings = get_settings()
        if not self._settings.GEMINI_API_KEY:
            raise LlmProviderError("GEMINI_API_KEY is not configured.")

    async def generate(self, system_prompt: str, history: list[ChatMessage], user_message: str) -> LlmResponse:
        contents = [
            {"role": "user" if m.role == "user" else "model", "parts": [{"text": m.content}]} for m in history
        ]
        contents.append({"role": "user", "parts": [{"text": user_message}]})

        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {
                "maxOutputTokens": self._settings.LLM_MAX_OUTPUT_TOKENS,
                "temperature": 0.4,
            },
        }
        url = f"{GEMINI_API_BASE}/models/{self._settings.GEMINI_MODEL}:generateContent"

        try:
            async with httpx.AsyncClient(timeout=self._settings.LLM_REQUEST_TIMEOUT_SECONDS) as client:
                response = await client.post(url, params={"key": self._settings.GEMINI_API_KEY}, json=payload)
                response.raise_for_status()
                data = response.json()
        except httpx.HTTPStatusError as exc:
            logger.error("Gemini API error: %s - %s", exc.response.status_code, exc.response.text)
            raise LlmProviderError("The AI assistant provider returned an error.") from exc
        except httpx.HTTPError as exc:
            logger.error("Gemini API request failed: %s", exc)
            raise LlmProviderError("Could not reach the AI assistant provider.") from exc

        try:
            text = data["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError) as exc:
            logger.error("Unexpected Gemini response shape: %s", data)
            raise LlmProviderError("The AI assistant returned an unexpected response.") from exc

        return LlmResponse(text=text, provider="gemini", model=self._settings.GEMINI_MODEL)
