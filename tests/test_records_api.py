"""Automated tests for CRUD endpoints, validation, and database persistence."""


def test_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_full_crud_lifecycle_and_persistence(client):
    create_payload = {
        "title": "FastAPI Service Architecture",
        "category": "Architecture",
        "description": "Design modular routers, schemas, and SQLAlchemy models.",
        "status": "active",
        "tags": ["fastapi", "backend", "python"],
    }
    create_res = client.post("/api/records", json=create_payload)
    assert create_res.status_code == 201
    created = create_res.json()
    record_id = created["id"]
    assert created["title"] == create_payload["title"]
    assert created["tags"] == ["fastapi", "backend", "python"]

    list_res = client.get("/api/records")
    assert list_res.status_code == 200
    assert list_res.json()["total"] == 1

    get_res = client.get(f"/api/records/{record_id}")
    assert get_res.status_code == 200
    assert get_res.json()["id"] == record_id

    update_res = client.put(
        f"/api/records/{record_id}",
        json={"status": "archived", "tags": ["fastapi", "done"]},
    )
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "archived"
    assert update_res.json()["tags"] == ["fastapi", "done"]

    search_res = client.get("/api/records", params={"search": "modular"})
    assert search_res.status_code == 200
    assert search_res.json()["total"] == 1

    tag_search_res = client.get("/api/records", params={"search": "done"})
    assert tag_search_res.status_code == 200
    assert tag_search_res.json()["total"] == 1

    del_res = client.delete(f"/api/records/{record_id}")
    assert del_res.status_code == 204

    missing_res = client.get(f"/api/records/{record_id}")
    assert missing_res.status_code == 404


def test_duplicate_title_returns_409(client):
    payload = {
        "title": "Unique Record Title",
        "category": "Notes",
        "description": "First entry with this title.",
    }
    assert client.post("/api/records", json=payload).status_code == 201

    dup_res = client.post("/api/records", json={**payload, "title": "unique record title"})
    assert dup_res.status_code == 409


def test_validation_rejects_invalid_payload(client):
    res = client.post(
        "/api/records",
        json={"title": "A", "category": "", "description": "no", "status": "invalid_status"},
    )
    assert res.status_code == 422
