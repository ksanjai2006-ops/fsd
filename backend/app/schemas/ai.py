"""Pydantic schemas for the local AI assistant endpoint."""

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator


class ChatHistoryItem(BaseModel):
    """Single historical conversation message."""

    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class AIAskRequest(BaseModel):
    """Request payload for POST /api/ai/ask."""

    question: str = Field(..., min_length=1, max_length=2000)
    record_id: Optional[int] = Field(default=None, ge=1)
    history: List[ChatHistoryItem] = Field(default_factory=list, max_length=10)

    @field_validator("question")
    @classmethod
    def strip_question(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question cannot be empty.")
        return cleaned


class AISourceRecord(BaseModel):
    """Database record used as grounding context."""

    id: int
    title: str
    category: str
    status: str


class AIAskResponse(BaseModel):
    """Structured response from POST /api/ai/ask."""

    answer: str
    model: str
    sources: List[AISourceRecord]
    total_records: int
    semantic_search_used: bool
