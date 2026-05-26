import { motion } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import { useDeferredValue, useMemo } from "react";
import { Link } from "react-router-dom";

import AutomationCard from "../components/AutomationCard";
import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import {
  useAutomations,
  useModifyAutomation,
  useReplaceAutomationFile,
  useRunAutomation,
  useStatusMutation,
  useAllLogs,
} from "../hooks/useAutomations";
import Heatmap from "../components/Heatmap";
import { useSearch } from "../state/SearchContext";
import { extractErrorMessage } from "../utils/format";

function computeStats(items) {
  return {
    total: items.length,
    active: items.filter((item) => item.status === "active").length,
    paused: items.filter((item) => item.status === "paused").length,
  };
}

export default function DashboardPage() {
  const { search } = useSearch();
  const deferredSearch = useDeferredValue(search);
  const automationsQuery = useAutomations();
  const modifyAutomation = useModifyAutomation();
  const replaceAutomationFile = useReplaceAutomationFile();
  const runAutomation = useRunAutomation();
  const pauseAutomation = useStatusMutation("pause");
  const resumeAutomation = useStatusMutation("resume");
  const deleteAutomation = useStatusMutation("delete");
  const { pushToast } = useToast();

  // Fetch all logs for the past 30 days
  const allLogsQuery = useAllLogs();

  const automations = automationsQuery.data || [];
  const stats = useMemo(() => computeStats(automations), [automations]);
  const filtered = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    if (!term) {
      return automations;
    }
    return automations.filter((automation) =>
      [automation.name, automation.template, automation.sentence].some((value) =>
        String(value).toLowerCase().includes(term),
      ),
    );
  }, [automations, deferredSearch]);

  async function wrapAction(action, successMessage) {
    try {
      await action();
      pushToast({
        title: "Dashboard updated",
        message: successMessage,
        tone: "success",
      });
    } catch (error) {
      pushToast({
        title: "Action failed",
        message: extractErrorMessage(error),
        tone: "danger",
      });
    }
  }

  return (
    <PageTransition>
      <section className="page-stack">
        <header className="dashboard-hero">
          <div className="hero-content">
            <span className="eyebrow">Dashboard</span>
            <h1>Manage your automations.</h1>
            <p>Pause, resume, run, and inspect the workflows that are already scheduled for your business.</p>
          </div>
        </header>

        <section className="metric-strip">
          <motion.div 
            className="metric-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="metric-header">
              <span>Total automations</span>
            </div>
            <h2>{stats.total}</h2>
          </motion.div>
          
          <motion.div 
            className="metric-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="metric-header">
              <span>Active</span>
            </div>
            <h2 style={{ color: 'var(--success)' }}>{stats.active}</h2>
          </motion.div>

          <motion.div 
            className="metric-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="metric-header">
              <span>Paused</span>
            </div>
            <h2 style={{ color: 'var(--danger)' }}>{stats.paused}</h2>
          </motion.div>
        </section>

        <section className="automation-grid">
          {automationsQuery.isLoading ? (
            <div className="skeleton-grid">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : automations.length === 0 ? (
            <motion.div 
              className="empty-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Sparkles size={40} style={{ color: 'var(--brand)', marginBottom: '1rem' }} />
              <h3>No automations yet</h3>
              <p>Create your first reminder, alert, or report to see it appear here.</p>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <Link to="/home" className="primary-button">
                  <Plus size={16} /> Create automation
                </Link>
              </div>
            </motion.div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No automations match "{deferredSearch}". Try a different search.</p>
            </div>
          ) : (
            <>
              <Heatmap logs={allLogsQuery.data || []} />
              {filtered.map((item) => (
                <AutomationCard
                  key={item.id}
                  automation={item}
                  onRun={() => wrapAction(() => runAutomation.mutateAsync(item.id), "Manual execution triggered.")}
                  onPause={() => wrapAction(() => pauseAutomation.mutateAsync(item.id), "Automation has been paused.")}
                  onResume={() => wrapAction(() => resumeAutomation.mutateAsync(item.id), "Automation is now active.")}
                  onDelete={() => wrapAction(() => deleteAutomation.mutateAsync(item.id), "Automation has been removed.")}
                  onFileChange={(file) => wrapAction(() => replaceAutomationFile.mutateAsync({ id: item.id, file }), "Data source updated.")}
                />
              ))}
            </>
          )}
          )}
        </section>
      </section>
    </PageTransition>
  );
}
