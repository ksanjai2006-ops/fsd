import React from "react";

export default function ConfirmDeleteModal({ record, onClose, onConfirm, deleting }) {
  if (!record) return null;

  return (
    <div className="modal d-block bg-dark bg-opacity-50" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title text-danger">Delete Record</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={deleting}
            />
          </div>
          <div className="modal-body">
            Are you sure you want to permanently delete{" "}
            <strong>
              #{record.id} — {record.title}
            </strong>
            ? This action cannot be undone.
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onClose}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => onConfirm(record.id)}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Record"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
