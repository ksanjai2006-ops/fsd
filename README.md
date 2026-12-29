# Local AI-Powered CRUD API with Full Stack AI Integration

A full-stack application combining a **FastAPI + SQLAlchemy** REST API, **React + Bootstrap 5** frontend, **Ollama + LangChain** local AI assistant (with `nomic-embed-text` semantic search), and **Linux `systemd`** service configuration.

---

## Project Structure

```text
ai-crud-project/
├── backend/
│   ├── app/
│   │   ├── core/           # Config, security (API key + rate limit), exception handlers
│   │   ├── database/       # SQLAlchemy engine, session lifecycle, base model
│   │   ├── models/         # Record ORM model
│   │   ├── schemas/        # Pydantic v2 validation schemas
│   │   ├── services/       # CRUD, Ollama embeddings, LangChain AI orchestrator
│   │   ├── routes/         # /api/records, /api/ai/ask, /api/health, /api/status
│   │   └── main.py         # FastAPI app entry point
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # Sidebar, Topbar, Modals, StatusBadge, Toasts
│   │   ├── pages/          # Dashboard, Records, AIAssistant, Settings
│   │   ├── services/       # Axios HTTP client & API modules
│   │   ├── hooks/          # Theme & Toast hooks
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── deployment/
│   └── ai-crud-api.service # Linux systemd unit file
├── tests/                  # Automated pytest suite
└── README.md
```

---

## Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **Ollama** installed and running locally (`http://localhost:11434`)

Pull the required local Ollama models:

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
```

---

## 1. Backend Setup & Execution

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:
- **Linux/macOS**: `source .venv/bin/activate`
- **Windows (PowerShell)**: `.\.venv\Scripts\Activate.ps1`

Install dependencies and configure environment variables:

```bash
pip install -r requirements.txt
cp .env.example .env
```

Start the FastAPI server:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

Interactive API docs:
- Swagger UI: `http://localhost:8001/docs`
- ReDoc: `http://localhost:8001/redoc`

### Optional PostgreSQL Configuration
In `backend/.env`, replace `DATABASE_URL`:
```env
DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/ai_crud_db
```
And install `psycopg2-binary` in your Linux/production virtualenv.

---

## 2. Frontend Setup & Execution

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The React UI runs at `http://localhost:5173`.

---

## 3. Running Automated Tests

From the project root (`ai-crud-project/`):

```bash
backend/.venv/bin/pytest -v tests   # Linux/macOS
# or on Windows:
backend\.venv\Scripts\python.exe -m pytest -v tests
```

---

## 4. Linux Production Deployment (`systemd` + `journalctl`)

1. Copy the project to `/opt/ai-crud-project` (or update paths in `deployment/ai-crud-api.service`).
2. Create `backend/.env` with production settings (`APP_ENV=production`, `API_KEY=<strong-secret>`, `CORS_ORIGINS=https://your-domain.com`).
3. Install the service file:

```bash
sudo cp deployment/ai-crud-api.service /etc/systemd/system/ai-crud-api.service
```

4. Manage and monitor the service with `systemctl` and `journalctl`:

```bash
sudo systemctl daemon-reload
sudo systemctl enable ai-crud-api
sudo systemctl start ai-crud-api
sudo systemctl status ai-crud-api
sudo systemctl restart ai-crud-api
journalctl -u ai-crud-api -f
```
