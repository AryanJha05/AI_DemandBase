import React from "react";
import { Link } from "react-router-dom";
import { CheckCheck } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";
import { formatDateTime } from "../utils/formatters";
import { EmptyState } from "../components/StateBlocks";

export default function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>Real-time Socket.IO alerts persisted in MongoDB ({unreadCount} unread).</p>
        </div>
        {unreadCount > 0 && (
          <button type="button" className="btn btn-secondary" onClick={markAllAsRead}>
            <CheckCheck size={15} /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState title="No notifications yet" description="Events such as high-intent account spikes, lead assignments, and due tasks appear here." />
      ) : (
        <div className="card" style={{ display: "grid", gap: "0.65rem" }}>
          {notifications.map((n) => (
            <div
              key={n._id}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "8px",
                border: "1px solid var(--border)",
                borderLeft: n.isRead ? "4px solid var(--border-strong)" : "4px solid var(--primary)",
                background: n.isRead ? "#fff" : "var(--primary-soft)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem"
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <strong>{n.title}</strong>
                  {!n.isRead && <span className="badge badge-blue">Unread</span>}
                </div>
                <p style={{ margin: "0.25rem 0", color: "var(--text-secondary)" }}>{n.message}</p>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", gap: "0.75rem" }}>
                  <span>{formatDateTime(n.createdAt)}</span>
                  {n.relatedCompanyId?._id && (
                    <Link to={`/companies/${n.relatedCompanyId._id}`}>View {n.relatedCompanyId.companyName}</Link>
                  )}
                </div>
              </div>

              {!n.isRead && (
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => markAsRead(n._id)}>
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
