"""Main FastAPI application entry point for Raahi360 API."""

import os
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncGenerator

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from app.api.destinations import router as destinations_router
from app.api.weather import router as weather_router
from app.api.assistant import router as assistant_router
from app.config import settings
from app.database import Base, engine
from app.ml.models import HimalayanMLModels


# In-memory sliding-window rate limiter buckets: key -> deque of request timestamps
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def _is_rate_limited(bucket_key: str, max_requests: int, window_sec: float = 60.0) -> bool:
    """Check and record a request against a sliding time window."""
    now = time.monotonic()
    q = _rate_buckets[bucket_key]
    cutoff = now - window_sec
    while q and q[0] < cutoff:
        q.popleft()
    if len(q) >= max_requests:
        return True
    q.append(now)
    return False


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Lifespan event context manager: initializes database schema and ML models."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    try:
        from app.database import async_session
        from app.models.destination import Destination
        from sqlalchemy import select, func

        async with async_session() as session:
            result = await session.execute(select(func.count(Destination.id)))
            count = result.scalar() or 0
            if count < 50:
                import sys
                backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
                if backend_dir not in sys.path:
                    sys.path.insert(0, backend_dir)
                from seed_data import seed
                await seed()
    except Exception as e:
        print(f"Warning: Auto-seed on startup failed: {e}")

    HimalayanMLModels.initialize()
    yield


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description="AI-powered travel intelligence platform — Know Your Destination Before You Go.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
    openapi_url="/openapi.json" if settings.DEBUG else None,
)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    """Apply per-IP rate limiting on API endpoints and attach security headers."""
    path = request.url.path
    if path.startswith("/api/"):
        forwarded = request.headers.get("x-forwarded-for", "")
        client_ip = forwarded.split(",")[0].strip() if forwarded else (
            request.client.host if request.client else "unknown"
        )

        if path.startswith("/api/v1/assistant/query"):
            if _is_rate_limited(f"assistant:{client_ip}", max_requests=15):
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded for AI assistant. Please wait a minute."},
                )
        elif request.query_params.get("refresh", "").lower() == "true":
            if _is_rate_limited(f"refresh:{client_ip}", max_requests=10):
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many live telemetry refresh requests. Please wait a minute."},
                )
        elif _is_rate_limited(f"api:{client_ip}", max_requests=60):
            return JSONResponse(
                status_code=429,
                content={"detail": "API rate limit exceeded. Please try again shortly."},
            )

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(self), camera=(), microphone=()"
    return response


# Restricted CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

# Include API Routers
app.include_router(destinations_router)
app.include_router(weather_router)
app.include_router(assistant_router)


@app.get("/api/health", tags=["Health"])
async def health_check():
    """Health check endpoint for readiness and liveness probes."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "features": [
            "destinations",
            "live_weather",
            "visibility_fog",
            "air_quality",
            "raahi_score",
            "comparison",
            "trip_planner",
            "ai_assistant",
            "ml_models",
        ],
    }


# Static frontend mounting for production (Render single-service deployment)
frontend_dist_path = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
assets_path = frontend_dist_path / "assets"

if assets_path.exists():
    app.mount("/assets", StaticFiles(directory=str(assets_path)), name="static-assets")

    images_path = frontend_dist_path / "images"
    if images_path.exists():
        app.mount("/images", StaticFiles(directory=str(images_path)), name="static-images")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="API route not found")
        if full_path in ("docs", "redoc", "openapi.json"):
            if settings.DEBUG:
                return RedirectResponse(url="/docs")
            raise HTTPException(status_code=404, detail="Not found")

        # Safely resolve static file strictly within frontend_dist_path
        if full_path:
            candidate = (frontend_dist_path / full_path).resolve()
            if not candidate.is_relative_to(frontend_dist_path):
                raise HTTPException(status_code=403, detail="Forbidden")
            if candidate.is_file():
                return FileResponse(str(candidate))

        index_file = frontend_dist_path / "index.html"
        if index_file.exists():
            return FileResponse(str(index_file))
        raise HTTPException(status_code=404, detail="Frontend bundle not found")
else:
    @app.get("/", include_in_schema=False)
    async def root_redirect():
        if settings.DEBUG:
            return RedirectResponse(url="/docs")
        return {"app": settings.APP_NAME, "status": "running"}
