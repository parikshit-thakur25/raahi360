"""Main FastAPI application entry point for Raahi360 API."""

import os
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from app.api.destinations import router as destinations_router
from app.api.weather import router as weather_router
from app.api.assistant import router as assistant_router
from app.config import settings
from app.database import Base, engine
from app.ml.models import HimalayanMLModels


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Lifespan event context manager: initializes database schema and ML models."""
    # Auto-create tables for SQLite mode
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Auto-seed if destinations count is less than 50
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

    # Pre-warm ML models
    HimalayanMLModels.initialize()
    yield


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description="AI-powered travel intelligence platform — Know Your Destination Before You Go.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
frontend_dist_path = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../frontend/dist")
)
assets_path = os.path.join(frontend_dist_path, "assets")

if os.path.exists(assets_path):
    app.mount("/assets", StaticFiles(directory=assets_path), name="static-assets")

    images_path = os.path.join(frontend_dist_path, "images")
    if os.path.exists(images_path):
        app.mount("/images", StaticFiles(directory=images_path), name="static-images")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        # Don't intercept API or docs routes
        if full_path.startswith("api"):
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="API route not found")
        if full_path in ("docs", "redoc", "openapi.json"):
            return RedirectResponse(url="/docs")
        # Check if the requested file exists in dist
        target_file = os.path.join(frontend_dist_path, full_path)
        if full_path and os.path.isfile(target_file):
            return FileResponse(target_file)
        # Fallback to SPA index.html
        index_file = os.path.join(frontend_dist_path, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return RedirectResponse(url="/docs")
else:
    @app.get("/", include_in_schema=False)
    async def root_redirect():
        return RedirectResponse(url="/docs")
