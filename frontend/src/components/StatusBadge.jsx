import React from "react";

const STATUS_CLASSES = {
  active: "text-bg-primary",
  pending: "text-bg-warning",
  archived: "text-bg-secondary",
};

export function StatusBadge({ status }) {
  const cls = STATUS_CLASSES[status] || "text-bg-secondary";
  return <span className={`badge ${cls} text-capitalize`}>{status}</span>;
}
