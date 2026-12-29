import React from "react";
import { StatusBadge } from "../components/StatusBadge";

export default function Dashboard({
  records,
  status,
  loading,
  onNavigate,
  onInspectRecord,
  onCreateNew,
}) {
  const recentRecords = records.slice(0, 5);
  const dbConnected = status?.database === "connected";
  const modelReady =
    status?.ollama_connected &&
    status?.available_models?.some(
      (m) => m === status.active_model || m.startsWith(`${status.active_model}:`)
    );

  return (
    <div className="d-flex flex-column gap-4">
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="surface-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-body-secondary small">Total Records</div>
                <div className="fs-3 fw-bold mt-1">
                  {loading ? "—" : status?.total_records ?? records.length}
                </div>
              </div>
              <span className="badge bg-primary-subtle text-primary p-2 rounded-3">
                <i className="bi bi-database fs-5" />
              </span>
            </div>
            <div className="small text-body-secondary mt-2">
              Persisted in {status?.database_dialect || "SQL"}
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="surface-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-body-secondary small">Database Status</div>
                <div className="fs-5 fw-bold mt-1">
                  {dbConnected ? "Connected" : "Disconnected"}
                </div>
              </div>
              <span
                className={`badge p-2 rounded-3 ${
                  dbConnected ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"
                }`}
              >
                <i className="bi bi-hdd-stack fs-5" />
              </span>
            </div>
            <div className="small text-body-secondary mt-2 text-uppercase">
              Engine: {status?.database_dialect || "unknown"}
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="surface-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-body-secondary small">AI Assistant</div>
                <div className="fs-5 fw-bold mt-1">
                  {modelReady ? "Ready" : status?.ollama_connected ? "Model Missing" : "Offline"}
                </div>
              </div>
              <span
                className={`badge p-2 rounded-3 ${
                  modelReady ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning"
                }`}
              >
                <i className="bi bi-cpu fs-5" />
              </span>
            </div>
            <div className="small text-body-secondary mt-2">
              Model: {status?.active_model || "—"}
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="surface-card p-3 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="text-body-secondary small">Quick Actions</div>
              <div className="fw-semibold mt-1">Manage & Query</div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button type="button" className="btn btn-primary btn-sm" onClick={onCreateNew}>
                <i className="bi bi-plus-lg me-1" />
                New Record
              </button>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => onNavigate("ai")}
              >
                <i className="bi bi-chat-dots me-1" />
                Ask AI
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="surface-card p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h6 className="mb-0 fw-semibold">Recently Created Records</h6>
            <small className="text-body-secondary">Latest entries stored in the database</small>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => onNavigate("records")}
          >
            View All
          </button>
        </div>

        {loading ? (
          <div className="text-center py-4 text-body-secondary">
            <div className="spinner-border spinner-border-sm me-2" />
            Loading records...
          </div>
        ) : recentRecords.length === 0 ? (
          <div className="text-center py-4 text-body-secondary">
            No records yet. Click <strong>New Record</strong> to create your first entry.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {recentRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => onInspectRecord(rec)}
                  >
                    <td className="text-body-secondary">#{rec.id}</td>
                    <td className="fw-medium">{rec.title}</td>
                    <td>{rec.category}</td>
                    <td>
                      <StatusBadge status={rec.status} />
                    </td>
                    <td className="text-body-secondary small">
                      {new Date(rec.updated_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
