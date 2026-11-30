"""API router for AI Travel Assistant."""

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.services.assistant_service import AIAssistantService

router = APIRouter(prefix="/api/v1/assistant", tags=["AI Travel Assistant"])


class QueryRequest(BaseModel):
    query: str
    profile: str = "general"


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
