import React, { useEffect, useState } from "react";

const EMPTY_FORM = {
  title: "",
  category: "",
  description: "",
  status: "active",
  tagsInput: "",
};

export default function RecordFormModal({ show, record, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (record) {
      setForm({
        title: record.title || "",
        category: record.category || "",
        description: record.description || "",
        status: record.status || "active",
        tagsInput: Array.isArray(record.tags) ? record.tags.join(", ") : "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setValidationError("");
  }, [record, show]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.title.trim().length < 2) {
      setValidationError("Title must be at least 2 characters.");
      return;
    }
    if (form.category.trim().length < 2) {
      setValidationError("Category must be at least 2 characters.");
      return;
    }
    if (form.description.trim().length < 3) {
      setValidationError("Description must be at least 3 characters.");
      return;
    }
    setValidationError("");
    const tags = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    onSubmit({
      title: form.title.trim(),
      category: form.category.trim(),
      status: form.status,
      description: form.description.trim(),
      tags,
    });
  };

  return (
    <div className="modal d-block bg-dark bg-opacity-50" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">
                {record ? `Edit Record #${record.id}` : "Create New Record"}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                disabled={submitting}
              />
            </div>
            <div className="modal-body">
              {validationError && (
                <div className="alert alert-danger py-2">{validationError}</div>
              )}

              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label fw-medium">Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g., PostgreSQL Production Migration"
                    maxLength={150}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">Category *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g., Project, Note, Task"
                    maxLength={80}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">Status</label>
                  <select
                    className="form-select"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="col-md-8">
                  <label className="form-label fw-medium">Tags (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    name="tagsInput"
                    value={form.tagsInput}
                    onChange={handleChange}
                    placeholder="api, backend, ollama"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-medium">Description *</label>
                  <textarea
                    className="form-control"
                    name="description"
                    rows={4}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Detailed notes or specifications for this record..."
                    maxLength={5000}
                    required
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving...
                  </>
                ) : record ? (
                  "Save Changes"
                ) : (
                  "Create Record"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
