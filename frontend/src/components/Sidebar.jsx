import React from "react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { id: "records", label: "Records", icon: "bi-table" },
  { id: "ai", label: "AI Assistant", icon: "bi-cpu" },
  { id: "settings", label: "Settings", icon: "bi-sliders" },
];

export default function Sidebar({ activePage, onSelectPage, isOpen, onClose, status }) {
  const dbConnected = status?.database === "connected";
  const modelReady =
    status?.ollama_connected &&
    status?.available_models?.some(
      (m) => m === status.active_model || m.startsWith(`${status.active_model}:`)
    );

  return (
    <>
      {isOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1035 }}
          onClick={onClose}
        />
      )}
      <aside className={`app-sidebar p-3 ${isOpen ? "open" : ""}`}>
        <div className="d-flex align-items-center justify-content-between mb-4 px-2">
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary p-2 rounded-3">
              <i className="bi bi-layers-fill fs-6" />
            </span>
            <div>
              <div className="fw-bold lh-1">AI CRUD Studio</div>
              <small className="text-body-secondary">Local LLM + FastAPI</small>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary d-lg-none"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-nav-link ${activePage === item.id ? "active" : ""}`}
              onClick={() => {
                onSelectPage(item.id);
                onClose();
              }}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="surface-card p-3 mt-3 small">
          <div className="fw-semibold mb-2">System Health</div>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="text-body-secondary">Database</span>
            <span className={`badge ${dbConnected ? "text-bg-success" : "text-bg-danger"}`}>
              {dbConnected ? "Connected" : "Offline"}
            </span>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <span className="text-body-secondary">Ollama LLM</span>
            <span
              className={`badge ${
                modelReady
                  ? "text-bg-success"
                  : status?.ollama_connected
                  ? "text-bg-warning"
                  : "text-bg-danger"
              }`}
            >
              {modelReady ? "Ready" : status?.ollama_connected ? "Model Missing" : "Offline"}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
