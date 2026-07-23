"""
Single switch point for LLM provider selection. Adding a new provider means
implementing LlmProvider and adding one branch here — nothing else in the
codebase (assistant service, prompts, memory) needs to change.
"""

from functools import lru_cache

from app.common.exceptions import LlmProviderError
from app.config import get_settings
from app.llm.base import LlmProvider


@lru_cache
def get_llm_provider() -> LlmProvider:
    settings = get_settings()

    if settings.LLM_PROVIDER == "gemini":
        from app.llm.gemini_provider import GeminiProvider

        return GeminiProvider()
    if settings.LLM_PROVIDER == "openai":
        from app.llm.openai_provider import OpenAiProvider

        return OpenAiProvider()
    if settings.LLM_PROVIDER == "anthropic":
        from app.llm.anthropic_provider import AnthropicProvider

        return AnthropicProvider()

    raise LlmProviderError(f"No LLM provider configured (LLM_PROVIDER={settings.LLM_PROVIDER}).")
