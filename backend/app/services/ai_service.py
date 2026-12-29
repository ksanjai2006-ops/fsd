"""Local AI assistant service using LangChain, Ollama, and live database records."""

import json
import logging
from typing import Any, Dict, List, Optional, Tuple

import httpx
from fastapi import HTTPException, status
from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_ollama import ChatOllama
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.record import Record
from app.schemas.ai import AIAskRequest, AIAskResponse, AISourceRecord
from app.services import embedding_service, record_service

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are the Local AI Assistant for the AI-Powered CRUD Application.
Answer user questions clearly, and when asked about application records, rely strictly on the LIVE DATABASE CONTEXT provided below.

RULES:
1. Never invent record IDs, titles, counts, statuses, or descriptions that are not in LIVE DATABASE CONTEXT.
2. If the database has 0 records or no matching records, state that plainly.
3. When explaining a selected record, cite its ID, title, category, status, tags, and description accurately.

LIVE DATABASE CONTEXT:
- Total records stored: {total_records}
- Status breakdown: {status_breakdown}
- Retrieved records ({retrieved_count}):
{records_json}
"""


def check_ollama_status() -> Tuple[bool, List[str]]:
    """Query local Ollama /api/tags to check reachability and installed models."""
    settings = get_settings()
    try:
        with httpx.Client(timeout=5.0) as client:
            res = client.get(f"{settings.OLLAMA_BASE_URL}/api/tags")
            res.raise_for_status()
            data: Dict[str, Any] = res.json()
            models = [m.get("name", "") for m in data.get("models", []) if m.get("name")]
            return True, models
    except Exception:
        return False, []


def _select_relevant_records(
    db: Session,
    question: str,
    record_id: Optional[int],
    max_records: int = 8,
) -> Tuple[List[Record], bool]:
    """Select relevant records via pinned ID, keyword match, and semantic cosine similarity."""
    all_records = db.query(Record).order_by(Record.updated_at.desc(), Record.id.desc()).all()
    if not all_records:
        return [], False

    selected: Dict[int, Record] = {}
    if record_id is not None:
        pinned = record_service.get_record_by_id(db, record_id)
        selected[pinned.id] = pinned

    tokens = [tok.lower() for tok in question.replace("?", " ").replace(",", " ").split() if len(tok) >= 3]
    for rec in all_records:
        haystack = f"{rec.title} {rec.category} {rec.status} {rec.description} {' '.join(rec.tags or [])}".lower()
        if any(tok in haystack for tok in tokens):
            selected.setdefault(rec.id, rec)

    semantic_used = False
    query_vec = embedding_service.generate_embedding(question)
    if query_vec is not None:
        scored: List[Tuple[float, Record]] = []
        for rec in all_records:
            if rec.embedding:
                score = embedding_service.cosine_similarity(query_vec, rec.embedding)
                scored.append((score, rec))
        if scored:
            semantic_used = True
            scored.sort(key=lambda pair: pair[0], reverse=True)
            for score, rec in scored[:max_records]:
                if score >= 0.25:
                    selected.setdefault(rec.id, rec)

    if len(selected) < min(max_records, len(all_records)):
        for rec in all_records:
            if len(selected) >= max_records:
                break
            selected.setdefault(rec.id, rec)

    return list(selected.values())[:max_records], semantic_used


def ask_ai(db: Session, payload: AIAskRequest) -> AIAskResponse:
    """Execute a LangChain + Ollama query grounded in live database records."""
    settings = get_settings()

    total_records = db.query(func.count(Record.id)).scalar() or 0
    breakdown_rows = db.query(Record.status, func.count(Record.id)).group_by(Record.status).all()
    status_breakdown = ", ".join(f"{k}: {v}" for k, v in sorted(breakdown_rows)) or "none"

    relevant_records, semantic_used = _select_relevant_records(
        db=db,
        question=payload.question,
        record_id=payload.record_id,
    )

    ollama_ok, available_models = check_ollama_status()
    if not ollama_ok:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Local Ollama service is not reachable. Start Ollama and try again.",
        )

    model_name = settings.OLLAMA_MODEL
    if available_models and not any(
        m == model_name or m.startswith(f"{model_name}:") for m in available_models
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Configured Ollama model '{model_name}' is not installed locally. Run 'ollama pull {model_name}'.",
        )

    history_messages = [
        HumanMessage(content=item.content) if item.role == "user" else AIMessage(content=item.content)
        for item in payload.history[-6:]
    ]

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", SYSTEM_PROMPT),
            MessagesPlaceholder(variable_name="history"),
            ("human", "{question}"),
        ]
    )

    records_json = (
        json.dumps([rec.to_context_dict() for rec in relevant_records], indent=2)
        if relevant_records
        else "[]"
    )

    try:
        llm = ChatOllama(
            model=model_name,
            base_url=settings.OLLAMA_BASE_URL,
            temperature=0.2,
            client_kwargs={"timeout": settings.OLLAMA_TIMEOUT},
        )
        chain = prompt | llm | StrOutputParser()
        answer = chain.invoke(
            {
                "total_records": total_records,
                "status_breakdown": status_breakdown,
                "retrieved_count": len(relevant_records),
                "records_json": records_json,
                "history": history_messages,
                "question": payload.question,
            }
        )
    except Exception as exc:
        logger.exception("Ollama inference error: %s", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Local Ollama model failed to generate a response.",
        ) from exc

    sources = [
        AISourceRecord(id=rec.id, title=rec.title, category=rec.category, status=rec.status)
        for rec in relevant_records
    ]

    return AIAskResponse(
        answer=answer.strip(),
        model=model_name,
        sources=sources,
        total_records=total_records,
        semantic_search_used=semantic_used,
    )
