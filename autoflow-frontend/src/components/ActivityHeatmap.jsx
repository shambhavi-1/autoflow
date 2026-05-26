import { useAllLogs } from "../hooks/useAutomations";
import { format, subDays, parseISO } from "date-fns";
import { useMemo } from "react";
import { Activity } from "lucide-react";

export default function ActivityHeatmap() {
  const { data: logs = [], isLoading } = useAllLogs();

  const days = useMemo(() => {
    const dates = [];
    const today = new Date();
    
    // We want the grid to end exactly on "today".
    // To align correctly with the Y-axis (Sun-Sat), the array must start on a Sunday.
    // today.getDay() returns 0 for Sun, 1 for Mon, etc.
    const currentWeekDays = today.getDay() + 1;
    const totalDays = 28 + currentWeekDays; // 4 full weeks + partial current week
    
    for (let i = totalDays - 1; i >= 0; i--) {
      dates.push(subDays(today, i));
    }

    const logsByDate = logs.reduce((acc, log) => {
      if (!log.run_at) return acc;
      const dateStr = format(parseISO(log.run_at), "yyyy-MM-dd");
      if (!acc[dateStr]) acc[dateStr] = [];
      acc[dateStr].push(log);
      return acc;
    }, {});

    return dates.map((date) => {
      const dateStr = format(date, "yyyy-MM-dd");
      const dayLogs = logsByDate[dateStr] || [];
      
      let status = "empty";
      let message = "No automations ran";

      if (dayLogs.length > 0) {
        const hasErrors = dayLogs.some(l => l.error_count > 0 || l.status === "error");
        if (hasErrors) {
          status = "error";
          message = `${dayLogs.length} run(s), with errors`;
        } else {
          status = dayLogs.length > 3 ? "success-high" : "success";
          message = `${dayLogs.length} successful run(s)`;
        }
      }

      return {
        date,
        dateStr,
        status,
        message,
        displayDate: format(date, "MMM d, yyyy")
      };
    });
  }, [logs]);

  if (isLoading) {
    return <div className="heatmap-container" style={{ minHeight: "180px" }} />;
  }

  return (
    <div className="heatmap-container">
      <div className="heatmap-header">
        <h3>
          <Activity size={20} color="var(--brand)" />
          Activity Heatmap
        </h3>
        <div className="heatmap-legend">
          <div className="legend-item"><div className="legend-box" style={{ background: "#EBEDF0" }} /> Empty</div>
          <div className="legend-item"><div className="legend-box" style={{ background: "#40C463" }} /> Success</div>
          <div className="legend-item"><div className="legend-box" style={{ background: "#E05D44" }} /> Failed</div>
        </div>
      </div>
      
      <div className="heatmap-grid-wrapper">
        <div className="heatmap-y-axis">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>
        
        <div className="heatmap-grid">
          {days.map((day) => (
            <div 
              key={day.dateStr} 
              className={`heatmap-day ${day.status}`}
            >
              <div className="tooltip">
                <span className="tooltip-date">{day.displayDate}</span>
                {day.message}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
