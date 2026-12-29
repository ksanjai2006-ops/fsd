"""Database CRUD and query service for Record entities."""

from typing import List, Optional, Tuple

from fastapi import HTTPException, status
from sqlalchemy import String, cast, func, or_
from sqlalchemy.orm import Session

from app.models.record import Record
from app.schemas.record import RecordCreate, RecordUpdate


def list_records(
    db: Session,
    *,
    search: Optional[str] = None,
    category: Optional[str] = None,
    record_status: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> Tuple[List[Record], int]:
    """Return filtered, paginated records and total matching count."""
    query = db.query(Record)

    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Record.title.ilike(pattern),
                Record.description.ilike(pattern),
                Record.category.ilike(pattern),
                cast(Record.tags, String).ilike(pattern),
            )
        )

    if category:
        query = query.filter(func.lower(Record.category) == category.strip().lower())

    if record_status:
        query = query.filter(func.lower(Record.status) == record_status.strip().lower())

    total = query.count()
    items = (
        query.order_by(Record.created_at.desc(), Record.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return items, total


def get_record_by_id(db: Session, record_id: int) -> Record:
    """Fetch a single record or raise 404."""
    record = db.query(Record).filter(Record.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Record with id {record_id} was not found.",
        )
    return record


def _ensure_unique_title(db: Session, title: str, exclude_id: Optional[int] = None) -> None:
    """Prevent duplicate titles case-insensitively."""
    query = db.query(Record).filter(func.lower(Record.title) == title.strip().lower())
    if exclude_id is not None:
        query = query.filter(Record.id != exclude_id)
    if query.first() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A record with title '{title.strip()}' already exists.",
        )


def create_record(
    db: Session,
    payload: RecordCreate,
    embedding: Optional[List[float]] = None,
) -> Record:
    """Create and persist a new record."""
    _ensure_unique_title(db, payload.title)
    record = Record(
        title=payload.title,
        category=payload.category,
        status=payload.status,
        description=payload.description,
        tags=payload.tags,
        embedding=embedding,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def update_record(
    db: Session,
    record_id: int,
    payload: RecordUpdate,
    embedding: Optional[List[float]] = None,
    update_embedding: bool = False,
) -> Record:
    """Update an existing record and persist changes."""
    record = get_record_by_id(db, record_id)

    update_data = payload.model_dump(exclude_unset=True)
    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one field must be provided for update.",
        )

    if "title" in update_data:
        _ensure_unique_title(db, update_data["title"], exclude_id=record_id)

    for field, value in update_data.items():
        setattr(record, field, value)

    if update_embedding:
        record.embedding = embedding

    db.commit()
    db.refresh(record)
    return record


def delete_record(db: Session, record_id: int) -> None:
    """Delete an existing record or raise 404."""
    record = get_record_by_id(db, record_id)
    db.delete(record)
    db.commit()


def get_record_stats(db: Session) -> dict:
    """Return aggregate counts grouped by status and category."""
    total = db.query(func.count(Record.id)).scalar() or 0
    status_rows = (
        db.query(Record.status, func.count(Record.id))
        .group_by(Record.status)
        .all()
    )
    category_rows = (
        db.query(Record.category, func.count(Record.id))
        .group_by(Record.category)
        .all()
    )
    return {
        "total": total,
        "by_status": {row[0]: row[1] for row in status_rows},
        "by_category": {row[0]: row[1] for row in category_rows},
    }
