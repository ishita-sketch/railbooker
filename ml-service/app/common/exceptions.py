"""
Application-wide exception types and a single global handler, mirroring the
Spring Boot backend's GlobalExceptionHandler pattern: every error the client
sees comes back as a consistent, structured JSON body instead of a raw
traceback.
"""

import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


class MlServiceError(Exception):
    """Base class for all expected/handled errors in this service."""

    def __init__(self, message: str, status_code: int = 500):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class UpstreamServiceError(MlServiceError):
    """Raised when a call to the Spring Boot backend (for retrieval/grounding) fails."""

    def __init__(self, message: str = "Could not reach the booking backend."):
        super().__init__(message, status_code=502)


class LlmProviderError(MlServiceError):
    """Raised when the configured LLM provider call fails or is misconfigured."""

    def __init__(self, message: str = "The AI assistant is temporarily unavailable."):
        super().__init__(message, status_code=503)


class ModelNotTrainedError(MlServiceError):
    """Raised when a prediction endpoint is called but its model artifact is missing."""

    def __init__(self, message: str = "Prediction model is not available yet."):
        super().__init__(message, status_code=503)


class ValidationFailedError(MlServiceError):
    def __init__(self, message: str):
        super().__init__(message, status_code=422)


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(MlServiceError)
    async def handle_ml_service_error(request: Request, exc: MlServiceError):
        logger.warning("Handled error on %s: %s", request.url.path, exc.message)
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": exc.__class__.__name__, "message": exc.message, "path": request.url.path},
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception):
        logger.exception("Unhandled error on %s", request.url.path)
        return JSONResponse(
            status_code=500,
            content={"error": "InternalError", "message": "Something went wrong.", "path": request.url.path},
        )
