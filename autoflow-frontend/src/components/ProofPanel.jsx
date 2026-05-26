import { useEffect, useMemo, useState } from "react";

import { useAutomationLogs } from "../hooks/useAutomations";
import { useSSE } from "../hooks/useSSE";

export default function ProofPanel({ automation, isOpen, onClose, isStreaming }) {
  const [liveLines, setLiveLines] = useState([]);
  const { data: logs = [], isLoading } = useAutomationLogs(automation?.id);

  useEffect(() => {
    if (!isOpen) {
      setLiveLines([]);
    }
  }, [isOpen, automation?.id]);

  useSSE(
    automation?.id,
    Boolean(isOpen && isStreaming && automation?.id),
    ({ event, data }) => {
      setLiveLines((current) => [...current, { event, data, id: `${event}-${current.length}-${Date.now()}` }]);
    },
  );

  const latestSummary = useMemo(() => logs[0]?.summary || automation?.sentence, [automation?.sentence, logs]);

  return (
    <aside className={isOpen ? "proof-panel open" : "proof-panel"} aria-hidden={!isOpen}>
      <div className="proof-shell">
        <div className="panel-header">
          <div>
            <div className="eyebrow">Proof Panel</div>
            <h3>{automation?.name || "No automation selected"}</h3>
          </div>
          <button className="ghost-button" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        {automation ? (
          <>
            <div className="proof-summary glass-panel">
              <span className="metric-label">Latest summary</span>
              <strong>{latestSummary}</strong>
            </div>

            <section className="proof-section">
              <div className="section-title-row">
                <h4>Live stream</h4>
                <span className={isStreaming ? "status-chip active" : "status-chip paused"}>
                  {isStreaming ? "Connected" : "Idle"}
                </span>
              </div>
              <div className="log-surface">
                {liveLines.length ? (
                  liveLines.map((line) => (
                    <div key={line.id} className={`log-line ${line.event}`}>
                      {line.data}
                    </div>
                  ))
                ) : (
                  <div className="empty-copy">Run an automation to see live proof lines stream in here.</div>
                )}
              </div>
            </section>

            <section className="proof-section">
              <div className="section-title-row">
                <h4>Execution history</h4>
                {isLoading ? <span className="muted">Loading...</span> : null}
              </div>
              <div className="history-list">
                {logs.length ? (
                  logs.map((log) => (
                    <div key={log.id} className="history-card">
                      <div className="history-head">
                        <strong>{log.summary}</strong>
                        <span>{new Date(log.run_at).toLocaleString()}</span>
                      </div>
                      <p>{log.log_text}</p>
                    </div>
                  ))
                ) : (
                  <div className="empty-copy">No historical runs yet.</div>
                )}
              </div>
            </section>
          </>
        ) : (
          <div className="empty-copy">Select an automation card to inspect proof, logs, and live output.</div>
        )}
      </div>
    </aside>
  );
}
