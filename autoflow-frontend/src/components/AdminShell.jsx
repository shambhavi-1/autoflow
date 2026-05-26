import { motion } from "framer-motion";
import { Activity, ArrowLeft, ClipboardList, Code, FileText, LayoutDashboard, LogOut, Shield, Users, Workflow } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../state/AuthContext";

const ADMIN_ITEMS = [
  { label: "Overview", icon: LayoutDashboard, to: "/admin" },
  { label: "Clients", icon: Users, to: "/admin?tab=users" },
  { label: "Workflows", icon: Workflow, to: "/admin?tab=automations" },
  { label: "Logs", icon: FileText, to: "/admin?tab=logs" },
  { label: "Templates", icon: Code, to: "/admin?tab=templates" },
  { label: "Audit", icon: ClipboardList, to: "/admin?tab=audit" },
  { label: "Health", icon: Activity, to: "/admin?tab=health" },
];

export default function AdminShell() {
  const { displayName, initials, logout, user } = useAuth();
  const location = useLocation();
  const activeTab = new URLSearchParams(location.search).get("tab") || "overview";

  return (
    <div className="admin-shell">
      <div className="ambient ambient-sage" />
      <div className="ambient ambient-amber" />

      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <div className="admin-lockup">
            <span className="brand-mark admin-brand-mark">
              <Shield size={18} />
            </span>
            <div className="brand-copy">
              <strong>AutoFlow Admin</strong>
              <small>Client control console</small>
            </div>
          </div>

          <nav className="admin-nav">
            {ADMIN_ITEMS.map((item) => {
              const itemTab = new URLSearchParams(item.to.split("?")[1]).get("tab") || "overview";
              const isActive = activeTab === itemTab;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-item ${isActive ? "active" : ""}`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-bottom">
          <div className="user-chip">
            <div className="avatar-badge">{initials}</div>
            <div className="user-copy">
              <strong>{displayName}</strong>
              <small>{user?.email}</small>
            </div>
          </div>

          <Link className="ghost-button admin-back-link" to="/dashboard">
            <ArrowLeft size={16} />
            <span>Back to client workspace</span>
          </Link>

          <button className="ghost-button sidebar-logout" type="button" onClick={logout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <motion.div
          className="admin-topbar"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div>
            <div className="breadcrumb">admin / control-plane</div>
            <h1>Admin Console</h1>
          </div>
          <div className="pill success">Role secured: admin</div>
        </motion.div>

        <section className="admin-frame">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
