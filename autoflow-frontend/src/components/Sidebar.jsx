import { motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../state/AuthContext";

const NAV_ITEMS = [
  { label: "Assistant", to: "/chat" },
  { label: "Create", to: "/home" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Profile", to: "/profile" },
  { label: "Settings", to: "/settings" },
];

export default function Sidebar() {
  const { user, displayName, initials, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark">AF</div>
        <div className="brand-copy">
          <strong>AutoFlow</strong>
          <small>Automation Suite</small>
        </div>
      </div>

      <nav className="nav-group">
        {NAV_ITEMS.map((item, idx) => (
          <motion.div
            key={item.to}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <NavLink
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <span>{item.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      <div className="user-chip">
        <div className="avatar-badge">{initials}</div>
        <div className="user-info">
          <strong>{displayName}</strong>
          <small>{user?.email}</small>
        </div>
      </div>

      <button className="secondary-button logout-btn" onClick={logout} style={{ marginTop: '1.5rem', width: '100%' }}>
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
