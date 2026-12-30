"""API router for AI Travel Assistant."""

from typing import Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.services.assistant_service import AIAssistantService

router = APIRouter(prefix="/api/v1/assistant", tags=["AI Travel Assistant"])

ProfileType = Literal["general", "snow_seeker", "clear_skies", "family", "adventure"]


class QueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500, description="User travel question")
    profile: ProfileType = "general"


@router.post("/query")
async def ask_assistant(
    request: QueryRequest,
    db: AsyncSession = Depends(get_db),
):
    """Ask conversational questions grounded in destination telemetry."""
    return await AIAssistantService.process_query(
        db=db,
        query=request.query,
        profile=request.profile,
    )


@router.get("/suggested-queries")
async def get_suggested_queries():
    """Retrieve sample questions to prompt the assistant."""
    return {"suggestions": AIAssistantService.SUGGESTED_QUERIES}
