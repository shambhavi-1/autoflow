import { Menu, Search as SearchIcon } from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import { useSearch } from "../state/SearchContext";
import { useAuth } from "../state/AuthContext";

const ROUTE_TITLES = {
  "/home": "Create Automation",
  "/dashboard": "Automation Dashboard",
  "/chat": "AI Assistant",
  "/profile": "User Profile",
  "/settings": "System Settings",
};

export default function Topbar({ onMenu }) {
  const location = useLocation();
  const { search, setSearch } = useSearch();
  const { user } = useAuth();

  const title = ROUTE_TITLES[location.pathname] || "Automation Studio";
  const breadcrumb = location.pathname.split("/").filter(Boolean).join(" / ") || "workspace";

  return (
    <header className="topbar">
      <div className="topbar-leading">
        <div>
          <div className="breadcrumb">{breadcrumb}</div>
          <h1>{title}</h1>
        </div>
      </div>

      <div className="topbar-actions">
        <label className="search-shell">
          <SearchIcon size={16} />
          <input 
            type="search" 
            placeholder="Search automations..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>


      </div>
    </header>
  );
}
