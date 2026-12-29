"""Pydantic validation schemas for Record CRUD endpoints."""

from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

RecordStatus = Literal["active", "pending", "archived"]


class RecordBase(BaseModel):
    """Shared validation rules for creating and updating records."""

    title: str = Field(..., min_length=2, max_length=150)
    category: str = Field(..., min_length=2, max_length=80)
    status: RecordStatus = Field(default="active")
    description: str = Field(..., min_length=3, max_length=5000)
    tags: List[str] = Field(default_factory=list, max_length=20)

    @field_validator("title", "category", "description")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace only.")
        return cleaned

    @field_validator("tags")
    @classmethod
    def normalize_tags(cls, tags: List[str]) -> List[str]:
        seen: set[str] = set()
        normalized: List[str] = []
        for raw in tags:
            tag = raw.strip().lower()
            if tag and tag not in seen:
                seen.add(tag)
                normalized.append(tag[:40])
        return normalized


class RecordCreate(RecordBase):
    """Payload for POST /api/records."""


class RecordUpdate(BaseModel):
    """Payload for PUT /api/records/{id}."""

    title: Optional[str] = Field(default=None, min_length=2, max_length=150)
    category: Optional[str] = Field(default=None, min_length=2, max_length=80)
    status: Optional[RecordStatus] = None
    description: Optional[str] = Field(default=None, min_length=3, max_length=5000)
    tags: Optional[List[str]] = Field(default=None, max_length=20)

    @field_validator("title", "category", "description")
    @classmethod
    def strip_optional_text(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace only.")
        return cleaned

    @field_validator("tags")
    @classmethod
    def normalize_optional_tags(cls, tags: Optional[List[str]]) -> Optional[List[str]]:
        if tags is None:
            return None
        seen: set[str] = set()
        normalized: List[str] = []
        for raw in tags:
            tag = raw.strip().lower()
            if tag and tag not in seen:
                seen.add(tag)
                normalized.append(tag[:40])
        return normalized


class RecordResponse(BaseModel):
    """Serialized record returned by CRUD endpoints."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    status: str
    description: str
    tags: List[str]
    created_at: datetime
    updated_at: datetime


class RecordListResponse(BaseModel):
    """Paginated list response for GET /api/records."""

    total: int
    skip: int
    limit: int
    items: List[RecordResponse]
