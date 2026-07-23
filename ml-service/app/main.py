import logging

from fastapi import FastAPI

from app.assistant.router import router as assistant_router
from app.common.exceptions import register_exception_handlers
from app.config import get_settings
from app.delay.router import router as delay_router
from app.logging_config import configure_logging
from app.waitlist.router import router as waitlist_router

configure_logging()
logger = logging.getLogger(__name__)
settings = get_settings()

app = FastAPI(
    title="RailBooker AI Service",
    description="Python/FastAPI microservice serving RailBooker's AI features: the LLM-powered "
    "Smart Travel Assistant, delay prediction, and waitlist confirmation prediction. "
    "Called internally by the Spring Boot backend — never exposed to the public internet directly.",
    version="1.0.0",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

register_exception_handlers(app)

app.include_router(assistant_router, prefix=settings.API_PREFIX)
app.include_router(delay_router, prefix=settings.API_PREFIX)
app.include_router(waitlist_router, prefix=settings.API_PREFIX)


@app.get("/health", tags=["Health"])
async def health() -> dict:
    return {"status": "UP", "service": settings.SERVICE_NAME}


@app.on_event("startup")
async def on_startup() -> None:
    logger.info("RailBooker AI service starting up. LLM provider=%s", settings.LLM_PROVIDER)
