import React from "react";

export function LoadingState({ message = "Loading data..." }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "2.25rem", color: "var(--text-muted)" }}>
      <p style={{ margin: 0, fontWeight: 600 }}>{message}</p>
    </div>
  );
}

export function EmptyState({ title = "No records found", description = "Try adjusting your filters or create a new record." }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "2rem" }}>
      <h3 style={{ margin: "0 0 0.35rem" }}>{title}</h3>
      <p style={{ margin: 0, color: "var(--text-muted)" }}>{description}</p>
    </div>
  );
}

export function ErrorAlert({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="btn btn-sm btn-secondary" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </div>
  );
}

export function SuccessAlert({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="alert alert-success" role="status">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="btn btn-sm btn-secondary" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </div>
  );
}
