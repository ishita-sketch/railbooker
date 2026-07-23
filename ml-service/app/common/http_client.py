"""
Shared HTTP client for calling back into the Spring Boot backend's public REST
API (train search, station search, live status) so the AI assistant can ground
its answers in real data instead of hallucinating train numbers/times.

This is deliberately a plain httpx client against the backend's existing
public endpoints (no new backend-internal API needed) — the same contract the
React frontend already consumes.
"""

import logging

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.common.exceptions import UpstreamServiceError
from app.config import get_settings

logger = logging.getLogger(__name__)


class BackendClient:
    def __init__(self) -> None:
        settings = get_settings()
        self._base_url = settings.BACKEND_BASE_URL
        self._client = httpx.AsyncClient(base_url=self._base_url, timeout=10.0)

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=0.5, max=4))
    async def _get(self, path: str, params: dict) -> dict | list:
        try:
            response = await self._client.get(path, params=params)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError as exc:
            logger.warning("Backend call failed: %s %s -> %s", path, params, exc)
            raise UpstreamServiceError(f"Backend request to {path} failed: {exc}") from exc

    async def search_stations(self, query: str) -> list[dict]:
        result = await self._get("/api/stations/search", {"query": query})
        return result if isinstance(result, list) else []

    async def search_trains(self, source: str, destination: str, journey_date: str, page: int = 0, size: int = 10) -> dict:
        return await self._get(
            "/api/trains/search",
            {"source": source, "destination": destination, "date": journey_date, "page": page, "size": size},
        )

    async def close(self) -> None:
        await self._client.aclose()


_backend_client: BackendClient | None = None


def get_backend_client() -> BackendClient:
    global _backend_client
    if _backend_client is None:
        _backend_client = BackendClient()
    return _backend_client
