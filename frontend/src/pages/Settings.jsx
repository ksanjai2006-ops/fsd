import React from "react";

export default function Settings({ status, theme, onToggleTheme, onRefresh }) {
  const dbConnected = status?.database === "connected";
  const hasModel = (name) =>
    Boolean(
      name &&
        status?.available_models?.some((m) => m === name || m.startsWith(`${name}:`))
    );

  return (
    <div className="row g-3">
      <div className="col-lg-6">
        <div className="surface-card p-3 h-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0 fw-semibold">Backend & Database</h6>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onRefresh}>
              Check Now
            </button>
          </div>
          <ul className="list-group list-group-flush">
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Backend API</span>
              <span
                className={`badge ${
                  status?.backend === "online" ? "text-bg-success" : "text-bg-danger"
                }`}
              >
                {status?.backend || "unreachable"}
              </span>
            </li>
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Database Connection</span>
              <span className={`badge ${dbConnected ? "text-bg-success" : "text-bg-danger"}`}>
                {status?.database || "offline"}
              </span>
            </li>
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Database Dialect</span>
              <span className="text-uppercase fw-medium">{status?.database_dialect || "—"}</span>
            </li>
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">API Key Auth</span>
              <span className="fw-medium">{status?.api_key_enabled ? "Enabled" : "Disabled"}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="col-lg-6">
        <div className="surface-card p-3 h-100">
          <h6 className="mb-3 fw-semibold">Local AI (Ollama) Configuration</h6>
          <ul className="list-group list-group-flush">
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Ollama Runtime</span>
              <span
                className={`badge ${
                  status?.ollama_connected ? "text-bg-success" : "text-bg-danger"
                }`}
              >
                {status?.ollama_connected ? "Running" : "Offline"}
              </span>
            </li>
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Ollama URL</span>
              <code>{status?.ollama_base_url || "—"}</code>
            </li>
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Chat Model</span>
              <span>
                <code>{status?.active_model || "—"}</code>{" "}
                <span
                  className={`badge ms-1 ${
                    hasModel(status?.active_model) ? "text-bg-success" : "text-bg-warning"
                  }`}
                >
                  {hasModel(status?.active_model) ? "Installed" : "Missing"}
                </span>
              </span>
            </li>
            <li className="list-group-item d-flex justify-content-between px-0">
              <span className="text-body-secondary">Embedding Model</span>
              <span>
                <code>{status?.embedding_model || "—"}</code>{" "}
                <span
                  className={`badge ms-1 ${
                    hasModel(status?.embedding_model) ? "text-bg-success" : "text-bg-warning"
                  }`}
                >
                  {hasModel(status?.embedding_model) ? "Installed" : "Missing"}
                </span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="col-12">
        <div className="surface-card p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h6 className="mb-1 fw-semibold">Appearance & Local Models</h6>
            <div className="small text-body-secondary">
              Installed Ollama models:{" "}
              {status?.available_models?.length
                ? status.available_models.join(", ")
                : "None detected"}
            </div>
          </div>
          <button type="button" className="btn btn-outline-primary" onClick={onToggleTheme}>
            <i className={`bi ${theme === "light" ? "bi-moon-stars" : "bi-sun"} me-2`} />
            Switch to {theme === "light" ? "Dark" : "Light"} Theme
          </button>
        </div>
      </div>
    </div>
  );
}
