"""Local AI assistant route."""

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import limiter, verify_api_key
from app.database.connection import get_db
from app.schemas.ai import AIAskRequest, AIAskResponse
from app.services import ai_service

settings = get_settings()

router = APIRouter(
    prefix="/api/ai",
    tags=["AI Assistant"],
    dependencies=[Depends(verify_api_key)],
)


@router.post("/ask", response_model=AIAskResponse)
@limiter.limit(settings.AI_RATE_LIMIT)
def ask_assistant(
    request: Request,
    payload: AIAskRequest,
    db: Session = Depends(get_db),
) -> AIAskResponse:
    """Answer user questions using local Ollama + LangChain grounded in database records."""
    _ = request
    return ai_service.ask_ai(db=db, payload=payload)
