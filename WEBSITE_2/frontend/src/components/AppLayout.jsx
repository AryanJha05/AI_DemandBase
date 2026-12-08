import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  Globe,
  LogOut,
  Megaphone,
  Menu,
  Target,
  UserCheck,
  Users,
  Shield
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { ROLE_LABELS } from "../utils/formatters";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { unreadCount, liveToast, dismissToast } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const role = user?.role;

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: BarChart3, roles: ["admin", "sales_manager", "sales_rep", "marketing_manager"] },
    { to: "/companies", label: "Companies", icon: Building2, roles: ["admin", "sales_manager", "sales_rep", "marketing_manager"] },
    { to: "/contacts", label: "Contacts", icon: Users, roles: ["admin", "sales_manager", "sales_rep"] },
    { to: "/leads", label: "Leads", icon: Target, roles: ["admin", "sales_manager", "sales_rep"] },
    { to: "/campaigns", label: "Campaigns", icon: Megaphone, roles: ["admin", "marketing_manager", "sales_manager"] },
    { to: "/tasks", label: "Tasks", icon: CheckSquare, roles: ["admin", "sales_manager", "sales_rep"] },
    { to: "/notifications", label: "Notifications", icon: Bell, roles: ["admin", "sales_manager", "sales_rep", "marketing_manager"] },
    { to: "/users", label: "User Management", icon: Shield, roles: ["admin"] },
    { to: "/profile", label: "Profile", icon: UserCheck, roles: ["admin", "sales_manager", "sales_rep", "marketing_manager"] }
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon" aria-hidden="true">
            <Activity size={19} />
          </div>
          <div>
            <strong>MarketPulse</strong>
            <small>B2B Sales &amp; ABM Suite</small>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-divider">Module 4 Visitor Tracker</div>
          <NavLink
            to="/demo-site"
            className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <Globe size={17} />
            <span>Demo ERP Website</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: "0.82rem", marginBottom: "0.55rem", color: "#cbd5e1" }}>
            <strong style={{ display: "block", color: "#fff" }}>{user?.name}</strong>
            <span style={{ color: "#94a3b8" }}>{user?.email}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: "100%" }}
            onClick={handleLogout}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 600, color: "var(--text-secondary)", fontSize: "0.88rem" }}>
              Jewellery ERP GTM Workspace
            </span>
          </div>

          <div className="topbar-right">
            <span className="role-chip">{ROLE_LABELS[role] || role}</span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate("/notifications")}
              aria-label="View notifications"
            >
              <Bell size={16} />
              {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {liveToast && (
        <div className="live-toast" role="status" aria-live="polite">
          <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.25rem" }}>
            <strong style={{ fontSize: "0.85rem" }}>{liveToast.title}</strong>
            <button
              type="button"
              onClick={dismissToast}
              style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
            >
              ✕
            </button>
          </div>
          <p style={{ margin: 0, fontSize: "0.82rem", color: "#cbd5e1" }}>{liveToast.message}</p>
        </div>
      )}
    </div>
  );
}
