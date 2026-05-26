import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function HintPill({ onTry }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show after 2s delay
    const timer = setTimeout(() => {
      const dismissed = localStorage.getItem("autoflow_hint_dismissed");
      if (!dismissed) {
        setVisible(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem("autoflow_hint_dismissed", "true");
  };

  const handleTry = () => {
    if (onTry) {
      onTry("Send overdue payment reminders every Monday at 9am");
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="hint-pill"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 1000,
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "24px",
            padding: "0.75rem 1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            boxShadow: "0 2px 24px rgba(0,0,0,0.06)",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "13px",
            color: "var(--color-text-secondary)",
          }}
        >
          <span>
            Try: <strong style={{ color: "var(--color-text-primary)" }}>"Send overdue payment reminders every Monday"</strong>
          </span>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button
              onClick={handleTry}
              style={{
                background: "var(--color-text-primary)",
                color: "var(--color-text-inverse)",
                border: "none",
                borderRadius: "12px",
                padding: "0.25rem 0.75rem",
                cursor: "pointer",
                fontWeight: 500,
                fontSize: "11px",
              }}
            >
              Try it
            </button>
            <button
              onClick={handleDismiss}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-muted)",
                fontSize: "16px",
                fontWeight: "bold",
                padding: "0 0.25rem",
              }}
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
