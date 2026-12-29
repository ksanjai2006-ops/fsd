"""Local embedding generation and cosine similarity using Ollama."""

import logging
import math
from typing import List, Optional

from langchain_ollama import OllamaEmbeddings

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def build_record_text(title: str, category: str, status: str, description: str, tags: List[str]) -> str:
    """Create a normalized text representation of a record for embedding."""
    tags_str = ", ".join(tags) if tags else ""
    return f"Title: {title}\nCategory: {category}\nStatus: {status}\nTags: {tags_str}\nDescription: {description}"


def generate_embedding(text: str) -> Optional[List[float]]:
    """Generate an embedding vector via local Ollama; return None if unavailable."""
    if not text.strip():
        return None
    settings = get_settings()
    try:
        client = OllamaEmbeddings(
            model=settings.OLLAMA_EMBED_MODEL,
            base_url=settings.OLLAMA_BASE_URL,
        )
        vector = client.embed_query(text)
        return [float(x) for x in vector]
    except Exception as exc:
        logger.warning("Embedding generation skipped (%s): %s", type(exc).__name__, exc)
        return None


def cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    """Compute cosine similarity between two equal-length float vectors."""
    if len(vec_a) != len(vec_b) or not vec_a:
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)
