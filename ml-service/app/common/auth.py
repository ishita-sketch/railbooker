"""
Shared-secret authentication between the Spring Boot backend and this ml-service.

The ml-service is never exposed outside the Docker network, but this header
check is cheap defense-in-depth: only the backend (which knows the shared
secret from the same .env file) can invoke prediction/assistant endpoints.
"""

from fastapi import Header, HTTPException, status

from app.config import get_settings


async def require_internal_token(x_internal_token: str = Header(default="")) -> None:
    settings = get_settings()
    if not settings.ML_SERVICE_INTERNAL_TOKEN or x_internal_token != settings.ML_SERVICE_INTERNAL_TOKEN:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or missing internal service token.")
