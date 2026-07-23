"""
Centralized, environment-driven configuration for the ml-service.

No secrets are ever hardcoded here — everything is read from environment
variables (populated by Docker Compose from the project's .env file), matching
the same pattern the Spring Boot backend already uses for its own secrets
(JWT_SECRET, RAZORPAY_KEY_SECRET, etc.).
"""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # --- Service ---
    SERVICE_NAME: str = "railbooker-ml-service"
    LOG_LEVEL: str = "INFO"
    API_PREFIX: str = "/api/v1"

    # --- Backend integration (for RAG-style retrieval grounding) ---
    BACKEND_BASE_URL: str = "http://backend:8080"
    ML_SERVICE_INTERNAL_TOKEN: str = "change-me"  # shared secret; backend -> ml-service auth

    # --- Redis (conversation memory, prediction result caching) ---
    REDIS_HOST: str = "redis"
    REDIS_PORT: int = 6379
    CONVERSATION_TTL_SECONDS: int = 60 * 60 * 2  # 2 hours of idle memory retention

    # --- LLM provider abstraction ---
    LLM_PROVIDER: Literal["gemini", "openai", "anthropic", "none"] = "gemini"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-3-5-haiku-latest"
    LLM_REQUEST_TIMEOUT_SECONDS: int = 20
    LLM_MAX_OUTPUT_TOKENS: int = 800

    # --- Model artifact paths ---
    DELAY_MODEL_PATH: str = "models/delay_model.joblib"
    WAITLIST_MODEL_PATH: str = "models/waitlist_model.joblib"


@lru_cache
def get_settings() -> Settings:
    return Settings()
