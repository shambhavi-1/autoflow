import React from "react";
import "./heatmap.css";
import { format, subDays, eachDayOfInterval } from "date-fns";

// Utility to map status to color
const statusColor = (status) => {
  switch (status) {
    case "success":
      return "#28a745"; // green
    case "failed":
      return "#dc3545"; // red
    default:
      return "#e0e0e0"; // gray for no run
  }
};

/**
 * Heatmap component displays a GitHub‑style calendar heatmap for the past 30 days.
 * Props:
 *   logs: Array of log objects with at least { run_at: string (ISO date), status: string }
 */
export default function Heatmap({ logs }) {
  // Build a map of date (yyyy‑MM‑dd) to latest status for that day
  const dateStatusMap = {};
  logs.forEach((log) => {
    const date = format(new Date(log.run_at), "yyyy-MM-dd");
    // Prefer failed over success for the day
    if (!dateStatusMap[date] || log.status === "failed") {
      dateStatusMap[date] = log.status;
    }
  });

  const today = new Date();
  const startDate = subDays(today, 29); // inclusive 30 days total
  const days = eachDayOfInterval({ start: startDate, end: today });

  // Group days into weeks (columns)
  const weeks = [];
  days.forEach((day) => {
    const weekIndex = Math.floor((day - startDate) / (7 * 24 * 60 * 60 * 1000));
    if (!weeks[weekIndex]) weeks[weekIndex] = [];
    weeks[weekIndex].push(day);
  });

  return (
    <div className="heatmap-container" style={{ overflowX: "auto" }}>
      <div className="heatmap-grid" style={{ display: "flex", gap: "4px" }}>
        {weeks.map((week, wi) => (
          <div key={wi} className="heatmap-week" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {week.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd");
              const status = dateStatusMap[dateKey];
              const bg = status ? statusColor(status) : "#f0f0f0";
              return (
                <div
                  key={dateKey}
                  className="heatmap-cell"
                  title={`${format(day, "MMM d, yyyy")}: ${status || "no run"}`}
                  style={{
                    width: "12px",
                    height: "12px",
                    backgroundColor: bg,
                    borderRadius: "2px",
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
