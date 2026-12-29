import React from "react";

const PAGE_TITLES = {
  dashboard: "Dashboard Overview",
  records: "Record Management",
  ai: "Local AI Assistant",
  settings: "System & Settings",
};

export default function Topbar({ activePage, theme, onToggleTheme, onOpenSidebar, onRefresh }) {
  return (
    <header className="app-topbar d-flex align-items-center justify-content-between gap-3">
      <div className="d-flex align-items-center gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-lg-none"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
        >
          <i className="bi bi-list fs-5" />
        </button>
        <h5 className="mb-0 fw-semibold">{PAGE_TITLES[activePage] || "Workspace"}</h5>
      </div>

      <div className="d-flex align-items-center gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={onRefresh}
          title="Refresh system data"
        >
          <i className="bi bi-arrow-clockwise me-1" />
          <span className="d-none d-sm-inline">Refresh</span>
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={onToggleTheme}
          title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
        >
          <i className={`bi ${theme === "light" ? "bi-moon-stars" : "bi-sun"} me-1`} />
          <span className="d-none d-sm-inline">{theme === "light" ? "Dark" : "Light"}</span>
        </button>
      </div>
    </header>
  );
}
