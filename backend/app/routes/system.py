"""System health and status endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import verify_api_key
from app.database.connection import engine, get_db
from app.models.record import Record
from app.schemas.system import HealthResponse, StatusResponse
from app.services import ai_service

router = APIRouter(prefix="/api", tags=["System"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Simple liveness endpoint."""
    settings = get_settings()
    return HealthResponse(
        status="ok",
        app_name=settings.APP_NAME,
        version=settings.APP_VERSION,
        environment=settings.APP_ENV,
    )


@router.get(
    "/status",
    response_model=StatusResponse,
    dependencies=[Depends(verify_api_key)],
)
def system_status(db: Session = Depends(get_db)) -> StatusResponse:
    """Return live backend, database, and Ollama diagnostics."""
    settings = get_settings()
    db_connected = False
    total_records = 0
    try:
        db.execute(text("SELECT 1"))
        db_connected = True
        total_records = db.query(func.count(Record.id)).scalar() or 0
    except Exception:
        db_connected = False

    ollama_ok, available_models = ai_service.check_ollama_status()

    return StatusResponse(
        backend="online",
        database="connected" if db_connected else "disconnected",
        database_dialect=engine.dialect.name,
        total_records=total_records,
        ollama_connected=ollama_ok,
        ollama_base_url=settings.OLLAMA_BASE_URL,
        active_model=settings.OLLAMA_MODEL,
        embedding_model=settings.OLLAMA_EMBED_MODEL,
        available_models=available_models,
        api_key_enabled=bool(settings.API_KEY),
    )
