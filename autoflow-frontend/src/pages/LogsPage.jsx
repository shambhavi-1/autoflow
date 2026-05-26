import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import { useAutomation, useAutomationLogs, useRunAutomation, useQueryDataset } from "../hooks/useAutomations";
import { useSSE } from "../hooks/useSSE";
import { extractErrorMessage, formatDate } from "../utils/format";

export default function LogsPage() {
  const { id } = useParams();
  const automationQuery = useAutomation(id);
  const logsQuery = useAutomationLogs(id);
  const runAutomation = useRunAutomation();
  const { pushToast } = useToast();
  const [streamLines, setStreamLines] = useState([]);

  const handleEvent = useCallback((event) => {
    setStreamLines((current) => [event.data, ...current].slice(0, 40));
  }, []);

  useSSE(id, true, handleEvent);

  const queryDataset = useQueryDataset();
  const [queryInput, setQueryInput] = useState("");
  const [queryMessages, setQueryMessages] = useState([]);
  
  async function handleQuery(e) {
    e.preventDefault();
    if (!queryInput.trim()) return;
    
    const userMsg = { role: "user", content: queryInput };
    setQueryMessages((prev) => [...prev, userMsg]);
    setQueryInput("");
    
    try {
      const response = await queryDataset.mutateAsync({ jobId: id, query: userMsg.content });
      setQueryMessages((prev) => [...prev, { role: "ai", content: response.answer, data: response.data }]);
    } catch (err) {
      setQueryMessages((prev) => [...prev, { role: "ai", content: "Failed to query dataset: " + extractErrorMessage(err), data: [] }]);
    }
  }

  const latestMetrics = useMemo(() => logsQuery.data?.[0] || null, [logsQuery.data]);

  async function handleRun() {
    try {
      await runAutomation.mutateAsync(id);
      pushToast({
        title: "Manual run queued",
        message: "Watch the live stream for new execution lines.",
        tone: "success",
      });
    } catch (error) {
      pushToast({
        title: "Run failed",
        message: extractErrorMessage(error),
        tone: "danger",
      });
    }
  }

  if (automationQuery.isLoading) {
    return (
      <PageTransition>
        <div className="skeleton-card tall" />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="page-stack">
        <section className="workflow-header">
          <div>
            <span className="eyebrow">Proof panel</span>
            <h1>{automationQuery.data.name}</h1>
            <p>Execution history, live SSE events, and run summaries live together here.</p>
          </div>
          <button className="primary-button" type="button" onClick={handleRun}>
            <Play size={16} />
            Run again
          </button>
        </section>

        <div className="logs-layout">
          <section className="panel log-panel">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Live stream</span>
                <h2>SSE Console</h2>
              </div>
              <div className="live-dot online">
                <span className="status-dot online" />
                Live
              </div>
            </div>

            <div className="log-console" style={{ position: 'relative' }}>
              <div 
                style={{ 
                  width: "12px", 
                  height: "18px", 
                  backgroundColor: "#00ffcc", 
                  animation: "blinkCursor 1s step-start infinite",
                  marginBottom: streamLines.length ? "8px" : "0",
                  boxShadow: "0 0 10px #00ffcc",
                  display: "inline-block"
                }} 
                title="Active Cursor"
              />
              {streamLines.length ? (
                streamLines.map((line, index) => (
                  <motion.div
                    key={`${line}-${index}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="log-line"
                  >
                    {line}
                  </motion.div>
                ))
              ) : (
                <div className="empty-copy">Waiting for stream events. Trigger a run to populate the console.</div>
              )}
            </div>
          </section>

          <aside className="log-sidebar">
            <div className="metric-grid">
              <div className="metric-card">
                <span>Sent</span>
                <strong>{latestMetrics?.sent_count ?? 0}</strong>
              </div>
              <div className="metric-card">
                <span>Skipped</span>
                <strong>{latestMetrics?.skipped_count ?? 0}</strong>
              </div>
              <div className="metric-card">
                <span>Errors</span>
                <strong>{latestMetrics?.error_count ?? 0}</strong>
              </div>
              <div className="metric-card">
                <span>Duration</span>
                <strong>{latestMetrics?.duration_ms ?? 0}ms</strong>
              </div>
            </div>

            <div className="panel log-history">
              <div className="section-heading compact">
                <h2>History</h2>
              </div>
              <div className="history-list">
                {(logsQuery.data || []).map((entry) => {
                  const logLines = (entry.log_text || "").split("\n").filter(Boolean);
                  const previewLines = logLines.slice(0, 3);
                  const hasMore = logLines.length > 3;

                  return (
                    <article key={entry.id} className="history-card">
                      <div className="history-top">
                        <span className={`status-badge ${entry.status.toLowerCase()}`}>
                          {entry.status}
                        </span>
                        <time className="timestamp">{formatDate(entry.run_at)}</time>
                      </div>
                      <div className="history-content">
                        {entry.summary && <p className="summary">{entry.summary}</p>}
                        {previewLines.length > 0 && (
                          <pre className="log-preview">
                            {previewLines.join("\n")}
                            {hasMore && "\n..."}
                          </pre>
                        )}
                      </div>
                    </article>
                  );
                })}
                {logsQuery.data?.length === 0 && (
                  <div className="empty-copy">No execution history found.</div>
                )}
              </div>
            </div>
          </aside>
        </div>
        
        {/* AI Dataset Assistant Section */}
        <section className="panel log-panel" style={{ marginTop: "1.5rem" }}>
          <div className="section-heading compact">
            <div>
              <span className="eyebrow">AI Powered</span>
              <h2>Dataset Query Assistant</h2>
            </div>
            <div className="live-dot online">
              <span className="status-dot online" />
              Live Data
            </div>
          </div>
          
          <div className="chat-container" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="chat-history" style={{ 
              maxHeight: "400px", 
              overflowY: "auto", 
              display: "flex", 
              flexDirection: "column", 
              gap: "1rem", 
              padding: "1rem",
              backgroundColor: "var(--color-surface)",
              borderRadius: "0.5rem"
            }}>
              {queryMessages.length === 0 ? (
                <div className="empty-copy">Ask me questions about your automation's live dataset (Google Sheets/CSV). For example: "Who hasn't paid?" or "What are the lowest stock items?"</div>
              ) : (
                queryMessages.map((msg, i) => (
                  <div key={i} style={{ 
                    alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                    backgroundColor: msg.role === "user" ? "var(--color-primary)" : "var(--color-border)",
                    color: msg.role === "user" ? "#111" : "inherit",
                    padding: "0.75rem 1rem",
                    borderRadius: "1rem",
                    maxWidth: "80%"
                  }}>
                    <strong>{msg.role === "user" ? "You" : "AI"}: </strong>
                    <span>{msg.content}</span>
                    
                    {/* Render table if AI returned data */}
                    {msg.data && msg.data.length > 0 && (
                      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
                          <thead>
                            <tr>
                              {Object.keys(msg.data[0]).map(key => (
                                <th key={key} style={{ textAlign: "left", padding: "0.5rem", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>{key}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {msg.data.map((row, rowIdx) => (
                              <tr key={rowIdx}>
                                {Object.values(row).map((val, colIdx) => (
                                  <td key={colIdx} style={{ padding: "0.5rem", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>{String(val)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))
              )}
              {queryDataset.isPending && (
                <div style={{ alignSelf: "flex-start", opacity: 0.5 }}>AI is analyzing data...</div>
              )}
            </div>
            
            <form onSubmit={handleQuery} style={{ display: "flex", gap: "0.5rem" }}>
              <input 
                type="text" 
                style={{ 
                  flex: 1, 
                  padding: "0.75rem 1rem", 
                  borderRadius: "0.5rem", 
                  border: "1px solid var(--color-border)", 
                  backgroundColor: "#fff", 
                  color: "#1A1A1A", 
                  caretColor: "#1A1A1A", 
                  fontSize: "0.95rem",
                  fontFamily: "inherit",
                  outline: "none"
                }}
                placeholder="Ask a question about the dataset..." 
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                disabled={queryDataset.isPending}
              />
              <button 
                type="submit" 
                className="primary-button"
                disabled={queryDataset.isPending || !queryInput.trim()}
              >
                Send
              </button>
            </form>
          </div>
        </section>
      </section>
    </PageTransition>
  );
}
