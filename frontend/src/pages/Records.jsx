import React, { useMemo, useState } from "react";
import { StatusBadge } from "../components/StatusBadge";

export default function Records({
  records,
  loading,
  onCreateNew,
  onEdit,
  onView,
  onDelete,
  onAskAI,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const categories = useMemo(() => {
    const unique = new Set(records.map((r) => r.category));
    return Array.from(unique).sort();
  }, [records]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter((rec) => {
      const tagsText = Array.isArray(rec.tags) ? rec.tags.join(" ").toLowerCase() : "";
      const matchesSearch =
        !term ||
        rec.title.toLowerCase().includes(term) ||
        rec.description.toLowerCase().includes(term) ||
        rec.category.toLowerCase().includes(term) ||
        tagsText.includes(term);
      const matchesStatus = !statusFilter || rec.status === statusFilter;
      const matchesCategory = !categoryFilter || rec.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [records, search, statusFilter, categoryFilter]);

  return (
    <div className="surface-card p-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex flex-wrap gap-2 flex-grow-1">
          <div className="input-group" style={{ maxWidth: 300 }}>
            <span className="input-group-text">
              <i className="bi bi-search" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search title, tags, description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            style={{ maxWidth: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="archived">Archived</option>
          </select>

          <select
            className="form-select"
            style={{ maxWidth: 180 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn btn-primary" onClick={onCreateNew}>
          <i className="bi bi-plus-lg me-1" />
          Add Record
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5 text-body-secondary">
          <div className="spinner-border spinner-border-sm me-2" />
          Loading records...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-5 text-body-secondary">No matching records found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Tags</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rec) => (
                <tr key={rec.id}>
                  <td className="text-body-secondary">#{rec.id}</td>
                  <td>
                    <div className="fw-medium">{rec.title}</div>
                    <small className="text-body-secondary d-block text-truncate" style={{ maxWidth: 300 }}>
                      {rec.description}
                    </small>
                  </td>
                  <td>{rec.category}</td>
                  <td>
                    <StatusBadge status={rec.status} />
                  </td>
                  <td className="small text-body-secondary">
                    {Array.isArray(rec.tags) && rec.tags.length > 0 ? rec.tags.join(", ") : "—"}
                  </td>
                  <td className="text-end">
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        title="View details"
                        onClick={() => onView(rec)}
                      >
                        <i className="bi bi-eye" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        title="Ask AI about this record"
                        onClick={() => onAskAI(rec)}
                      >
                        <i className="bi bi-cpu" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        title="Edit record"
                        onClick={() => onEdit(rec)}
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        title="Delete record"
                        onClick={() => onDelete(rec)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
