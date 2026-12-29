"""System health and diagnostics schemas."""

from typing import List
from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    environment: str


class StatusResponse(BaseModel):
    backend: str
    database: str
    database_dialect: str
    total_records: int
    ollama_connected: bool
    ollama_base_url: str
    active_model: str
    embedding_model: str
    available_models: List[str]
    api_key_enabled: bool
