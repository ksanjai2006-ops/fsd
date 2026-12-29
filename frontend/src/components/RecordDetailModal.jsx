import React from "react";
import { StatusBadge } from "./StatusBadge";

export default function RecordDetailModal({ record, onClose, onAskAI }) {
  if (!record) return null;

  return (
    <div className="modal d-block bg-dark bg-opacity-50" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <div>
              <span className="text-body-secondary small">Record #{record.id}</span>
              <h5 className="modal-title mb-0">{record.title}</h5>
            </div>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            <div className="d-flex flex-wrap gap-2 mb-3">
              <span className="badge text-bg-light border text-dark">{record.category}</span>
              <StatusBadge status={record.status} />
            </div>

            <div className="mb-3">
              <div className="text-body-secondary small fw-semibold mb-1">Description</div>
              <div className="p-3 rounded border bg-body-tertiary" style={{ whiteSpace: "pre-wrap" }}>
                {record.description}
              </div>
            </div>

            {Array.isArray(record.tags) && record.tags.length > 0 && (
              <div className="mb-3">
                <div className="text-body-secondary small fw-semibold mb-1">Tags</div>
                <div className="d-flex flex-wrap gap-1">
                  {record.tags.map((tag) => (
                    <span key={tag} className="badge rounded-pill text-bg-secondary">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="row text-body-secondary small mt-3 pt-3 border-top">
              <div className="col-sm-6">
                Created: {new Date(record.created_at).toLocaleString()}
              </div>
              <div className="col-sm-6 text-sm-end">
                Updated: {new Date(record.updated_at).toLocaleString()}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => onAskAI(record)}
            >
              <i className="bi bi-cpu me-1" />
              Explain with AI
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
