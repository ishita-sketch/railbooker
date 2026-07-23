"""
Provider-agnostic LLM interface. Every concrete provider (Gemini, OpenAI,
Anthropic) implements this same contract, so the assistant service never
knows or cares which vendor is behind it. Switching providers is a single
config change (LLM_PROVIDER env var) — see llm/factory.py.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class ChatMessage:
    role: str  # "user" | "assistant"
    content: str


@dataclass
class LlmResponse:
    text: str
    provider: str
    model: str


class LlmProvider(ABC):
    @abstractmethod
    async def generate(self, system_prompt: str, history: list[ChatMessage], user_message: str) -> LlmResponse:
        """Generate a reply given a system prompt, prior turns, and the new user message."""
        raise NotImplementedError
