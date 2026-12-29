"""REST CRUD endpoints for records."""

from typing import Optional

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.security import verify_api_key
from app.database.connection import get_db
from app.schemas.record import (
    RecordCreate,
    RecordListResponse,
    RecordResponse,
    RecordUpdate,
)
from app.services import embedding_service, record_service

router = APIRouter(
    prefix="/api/records",
    tags=["Records"],
    dependencies=[Depends(verify_api_key)],
)


@router.get("", response_model=RecordListResponse)
def list_all_records(
    search: Optional[str] = Query(default=None, max_length=120),
    category: Optional[str] = Query(default=None, max_length=80),
    status_filter: Optional[str] = Query(default=None, alias="status", max_length=30),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> RecordListResponse:
    """Retrieve all records with optional search, category, status, and pagination."""
    items, total = record_service.list_records(
        db,
        search=search,
        category=category,
        record_status=status_filter,
        skip=skip,
        limit=limit,
    )
    return RecordListResponse(total=total, skip=skip, limit=limit, items=items)


@router.get("/{record_id}", response_model=RecordResponse)
def get_single_record(record_id: int, db: Session = Depends(get_db)) -> RecordResponse:
    """Retrieve a single record by ID."""
    return record_service.get_record_by_id(db, record_id)


@router.post("", response_model=RecordResponse, status_code=status.HTTP_201_CREATED)
def create_new_record(
    payload: RecordCreate,
    db: Session = Depends(get_db),
) -> RecordResponse:
    """Create a new record and compute its local embedding if Ollama is available."""
    text_repr = embedding_service.build_record_text(
        payload.title,
        payload.category,
        payload.status,
        payload.description,
        payload.tags,
    )
    vector = embedding_service.generate_embedding(text_repr)
    return record_service.create_record(db, payload, embedding=vector)


@router.put("/{record_id}", response_model=RecordResponse)
def update_existing_record(
    record_id: int,
    payload: RecordUpdate,
    db: Session = Depends(get_db),
) -> RecordResponse:
    """Update an existing record and refresh its embedding."""
    existing = record_service.get_record_by_id(db, record_id)
    text_repr = embedding_service.build_record_text(
        payload.title if payload.title is not None else existing.title,
        payload.category if payload.category is not None else existing.category,
        payload.status if payload.status is not None else existing.status,
        payload.description if payload.description is not None else existing.description,
        payload.tags if payload.tags is not None else (existing.tags or []),
    )
    vector = embedding_service.generate_embedding(text_repr)
    return record_service.update_record(
        db,
        record_id,
        payload,
        embedding=vector,
        update_embedding=vector is not None,
    )


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_record(record_id: int, db: Session = Depends(get_db)) -> Response:
    """Delete an existing record."""
    record_service.delete_record(db, record_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
