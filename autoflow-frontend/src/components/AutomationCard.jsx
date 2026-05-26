import { motion } from "framer-motion";
import { 
  Pause, 
  Play, 
  Trash2, 
  MoreVertical, 
  FileSpreadsheet,
  ArrowUpRight,
  ScrollText
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatDate, humanizeTemplate } from "../utils/format";

export default function AutomationCard({
  automation,
  onDelete,
  onPause,
  onReplaceFile,
  onResume,
  onRun,
  onFileChange,
  onRename,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  function handleRun() {
    if (onRun) onRun(automation.id);
  }
  function handlePause() {
    if (onPause) onPause(automation.id);
    setIsMenuOpen(false);
  }
  function handleResume() {
    if (onResume) onResume(automation.id);
    setIsMenuOpen(false);
  }
  function handleDelete() {
    if (onDelete) onDelete(automation.id);
    setIsMenuOpen(false);
  }
  function handleFileSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (onFileChange) onFileChange(file);
    else if (onReplaceFile) onReplaceFile(automation.id, file);
    e.target.value = "";
  }

  // Map backend status to badge class
  const getBadgeClass = (status) => {
    if (status === "active") return "badge-active";
    if (status === "paused") return "badge-paused";
    return "badge-error";
  };

  return (
    <motion.article 
      className="automation-card font-body"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: "var(--shadow-card)" }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      style={{
        background: "var(--color-surface)",
        borderRadius: "32px",
        padding: "32px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        border: "1px solid var(--color-border-light)",
        minHeight: "280px",
      }}
    >
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <span className={getBadgeClass(automation.status)}>
            ● {automation.status.charAt(0).toUpperCase() + automation.status.slice(1)}
          </span>
          
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              onClick={handleRun}
              title="Run Now"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.6)",
                border: "1px solid var(--color-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "background 0.2s ease",
              }}
            >
              <Play size={14} fill="currentColor" />
            </button>
            
            <div className="dropdown-shell" ref={menuRef} style={{ position: "relative" }}>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.6)",
                  border: "1px solid var(--color-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <MoreVertical size={14} />
              </button>
              {isMenuOpen && (
                <div className="dropdown-menu" style={{ position: "absolute", right: 0, top: "40px", zIndex: 10 }}>
                  {automation.status === "active" ? (
                    <button type="button" onClick={handlePause}>
                      <Pause size={14} /> Pause
                    </button>
                  ) : (
                    <button type="button" onClick={handleResume}>
                      <Play size={14} /> Resume
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setIsMenuOpen(false);
                    }}
                  >
                    <FileSpreadsheet size={14} /> Replace CSV
                  </button>
                  <div className="divider" />
                  <button
                    className="danger-text"
                    type="button"
                    onClick={handleDelete}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <Link to={`/automation/${automation.id}`} className="card-title-link" style={{ textDecoration: "none", color: "inherit", display: "flex", alignItems: "center", gap: "6px" }}>
          <h3 className="font-display" style={{ fontSize: "22px", fontWeight: 400, margin: 0 }}>
            {automation.name}
          </h3>
          <ArrowUpRight size={16} color="var(--color-text-muted)" />
        </Link>
        <p className="font-body" style={{ fontSize: "11px", textTransform: "uppercase", color: "var(--color-text-muted)", marginTop: "4px", letterSpacing: "0.05em" }}>
          {humanizeTemplate(automation.template)}
        </p>
        <p className="font-body" style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginTop: "12px", lineHeight: 1.5 }}>
          {automation.sentence.length > 80 ? `${automation.sentence.slice(0, 80)}...` : automation.sentence}
        </p>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border-light)", paddingTop: "16px", marginTop: "24px" }}>
        <span className="font-body" style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
          {automation.last_run ? `Last run ${formatDate(automation.last_run)}` : "Never run"}
        </span>
        <Link 
          to={`/automation/${automation.id}`} 
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "4px", 
            fontSize: "12px", 
            color: "var(--color-text-primary)", 
            textDecoration: "none",
            fontWeight: 500
          }}
        >
          <ScrollText size={14} />
          <span>Logs & History</span>
        </Link>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        hidden
        accept=".csv"
        onChange={handleFileSelected}
      />
    </motion.article>
  );
}
