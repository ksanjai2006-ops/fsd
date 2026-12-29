"""Tests for system diagnostics and local AI assistant endpoints."""

from app.services import ai_service


def test_system_status_endpoint(client):
    res = client.get("/api/status")
    assert res.status_code == 200
    body = res.json()
    assert body["backend"] == "online"
    assert body["database"] == "connected"
    assert "ollama_connected" in body


def test_ai_ask_validation_rejects_empty_question(client):
    res = client.post("/api/ai/ask", json={"question": "   "})
    assert res.status_code == 422


def test_ai_ask_uses_live_database_records(client, monkeypatch):
    create_res = client.post(
        "/api/records",
        json={
            "title": "Ollama Local LLM Setup",
            "category": "AI",
            "description": "Configured qwen2.5:1.5b and nomic-embed-text for local inference.",
            "status": "active",
            "tags": ["ollama", "llm"],
        },
    )
    assert create_res.status_code == 201
    record_id = create_res.json()["id"]

    status_body = client.get("/api/status").json()
    active_model = status_body["active_model"]
    has_model = any(
        m == active_model or m.startswith(f"{active_model}:")
        for m in status_body.get("available_models", [])
    )

    if status_body["ollama_connected"] and has_model:
        ai_res = client.post(
            "/api/ai/ask",
            json={
                "question": "How many records are stored and what is the title of the AI record?",
                "record_id": record_id,
            },
        )
        assert ai_res.status_code == 200
        body = ai_res.json()
        assert body["total_records"] == 1
        assert len(body["sources"]) == 1
        assert body["sources"][0]["id"] == record_id
        assert len(body["answer"]) > 0
    else:
        monkeypatch.setattr(ai_service, "check_ollama_status", lambda: (False, []))
        ai_res = client.post("/api/ai/ask", json={"question": "How many records are stored?"})
        assert ai_res.status_code == 503
