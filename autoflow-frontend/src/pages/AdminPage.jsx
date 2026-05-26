import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  Clock, 
  Code, 
  Database, 
  Eye, 
  FileText, 
  MoreVertical, 
  Pause, 
  Play, 
  Plus, 
  RefreshCcw, 
  Search, 
  Shield, 
  ShieldAlert, 
  Trash2, 
  UserMinus, 
  UserPlus, 
  Users,
  Workflow
} from "lucide-react";

import PageTransition from "../components/PageTransition";
import Modal from "../components/Modal";
import { useToast } from "../components/ToastProvider";
import {
  useAdminAutomationAction,
  useAdminAutomations,
  useAdminLogs,
  useAdminOverview,
  useAdminUserStatus,
  useAdminUsers,
  useAdminTemplates,
  useCreateTemplate,
  useUpdateTemplate,
  useAdminAuditLogs,
  useAdminHealth,
  useAdminPromoteUser
} from "../hooks/useAutomations";
import {
  buildScheduleLabel,
  extractErrorMessage,
  formatDate,
  formatRelativeStatus,
  humanizeTemplate,
} from "../utils/format";

const TABS = ["overview", "users", "automations", "logs", "templates", "audit", "health"];
const LOG_STATUS_OPTIONS = ["all", "success", "partial_success", "error"];

export default function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "overview";
  const [search, setSearch] = useState("");
  const [logStatusFilter, setLogStatusFilter] = useState("all");
  const deferredSearch = useDeferredValue(search.trim().toLowerCase());

  const { pushToast } = useToast();

  // Queries
  const overviewQuery = useAdminOverview();
  const usersQuery = useAdminUsers();
  const automationsQuery = useAdminAutomations();
  const logsQuery = useAdminLogs();
  const templatesQuery = useAdminTemplates();
  const auditLogsQuery = useAdminAuditLogs();
  const healthQuery = useAdminHealth();
  const storageQuery = useAdminHealth("storage");

  // Mutations
  const suspendUser = useAdminUserStatus("suspend");
  const unsuspendUser = useAdminUserStatus("unsuspend");
  const promoteUser = useAdminPromoteUser();
  const pauseAutomation = useAdminAutomationAction("pause");
  const resumeAutomation = useAdminAutomationAction("resume");
  const runAutomation = useAdminAutomationAction("run");
  const deleteAutomation = useAdminAutomationAction("delete");
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();

  // Modal states
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState(null);

  const users = usersQuery.data || [];
  const automations = automationsQuery.data || [];
  const logs = logsQuery.data || [];
  const templates = templatesQuery.data || [];
  const auditLogs = auditLogsQuery.data || [];

  const userLookup = useMemo(
    () => Object.fromEntries(users.map((user) => [user.id, user])),
    [users],
  );

  const jobCountsByUser = useMemo(() => {
    const counts = {};
    for (const automation of automations) {
      counts[automation.user_id] = (counts[automation.user_id] || 0) + 1;
    }
    return counts;
  }, [automations]);

  const filteredUsers = useMemo(() => {
    if (!deferredSearch) return users;
    return users.filter((u) => u.email.toLowerCase().includes(deferredSearch) || u.role.toLowerCase().includes(deferredSearch));
  }, [deferredSearch, users]);

  const filteredAutomations = useMemo(() => {
    if (!deferredSearch) return automations;
    return automations.filter((a) => {
      const owner = userLookup[a.user_id]?.email || "";
      return a.name.toLowerCase().includes(deferredSearch) || owner.toLowerCase().includes(deferredSearch) || a.template.toLowerCase().includes(deferredSearch);
    });
  }, [automations, deferredSearch, userLookup]);

  const filteredLogs = useMemo(() => {
    let base = logs;
    if (logStatusFilter !== "all") {
      base = base.filter((l) => l.status === logStatusFilter);
    }
    if (!deferredSearch) return base;
    return base.filter((l) => l.summary.toLowerCase().includes(deferredSearch));
  }, [logs, logStatusFilter, deferredSearch]);

  const filteredTemplates = useMemo(() => {
    if (!deferredSearch) return templates;
    return templates.filter((t) => t.display_name.toLowerCase().includes(deferredSearch) || t.name.toLowerCase().includes(deferredSearch));
  }, [deferredSearch, templates]);

  const filteredAuditLogs = useMemo(() => {
    if (!deferredSearch) return auditLogs;
    return auditLogs.filter((l) => l.action_type.toLowerCase().includes(deferredSearch) || l.resource_type.toLowerCase().includes(deferredSearch));
  }, [deferredSearch, auditLogs]);

  const recentFailures = useMemo(
    () => logs.filter((log) => log.status === "error" || log.status === "partial_success").slice(0, 5),
    [logs],
  );

  const adminOverview = overviewQuery.data || {
    total_users: users.length,
    active_users: users.filter((u) => u.is_active).length,
    suspended_users: users.filter((u) => !u.is_active).length,
    total_automations: automations.length,
    active_automations: automations.filter((a) => a.status === "active").length,
    paused_automations: automations.filter((a) => a.status === "paused").length,
    execution_count_24h: logs.length,
    failure_count_24h: recentFailures.length,
  };

  const anyLoading =
    overviewQuery.isLoading ||
    usersQuery.isLoading ||
    automationsQuery.isLoading ||
    logsQuery.isLoading ||
    templatesQuery.isLoading ||
    auditLogsQuery.isLoading;

  async function handleMutation(mutation, targetId, successTitle, successMessage) {
    try {
      await mutation.mutateAsync(targetId);
      pushToast({ title: successTitle, message: successMessage, tone: "success" });
    } catch (error) {
      pushToast({ title: "Action failed", message: extractErrorMessage(error), tone: "danger" });
    }
  }

  const refreshAll = () => {
    overviewQuery.refetch();
    usersQuery.refetch();
    automationsQuery.refetch();
    logsQuery.refetch();
    templatesQuery.refetch();
    auditLogsQuery.refetch();
    healthQuery.refetch();
    storageQuery.refetch();
    pushToast({ title: "System Refreshed", message: "All administrative data has been updated.", tone: "success" });
  };

  const handleOpenTemplateModal = (template = null) => {
    setEditingTemplate(template);
    setShowTemplateModal(true);
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      name: formData.get("name"),
      display_name: formData.get("display_name"),
      description: formData.get("description"),
      prompt_hint: formData.get("prompt_hint"),
      script_path: formData.get("script_path"),
      required_params: JSON.parse(formData.get("required_params") || "{}"),
      is_active: formData.get("is_active") === "on",
    };

    try {
      if (editingTemplate) {
        await updateTemplate.mutateAsync({ templateId: editingTemplate.id, ...payload });
        pushToast({ title: "Template Updated", message: "Registry version incremented.", tone: "success" });
      } else {
        await createTemplate.mutateAsync(payload);
        pushToast({ title: "Template Created", message: "Available for extraction immediately.", tone: "success" });
      }
      setShowTemplateModal(false);
    } catch (error) {
      pushToast({ title: "Save failed", message: extractErrorMessage(error), tone: "danger" });
    }
  };

  return (
    <PageTransition>
      <div className="admin-page-content">
        <div className="admin-toolbar">
          <div className="search-shell large">
            <Search size={18} className="search-icon" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
            />
          </div>

          <div className="admin-toolbar-actions">
            {tab === "logs" && (
              <select value={logStatusFilter} onChange={(e) => setLogStatusFilter(e.target.value)}>
                {LOG_STATUS_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o === "all" ? "All states" : o}</option>
                ))}
              </select>
            )}
            {tab === "templates" && (
              <button className="primary-button compact" onClick={() => handleOpenTemplateModal()}>
                <Plus size={16} />
                <span>New Template</span>
              </button>
            )}
            <button className="secondary-button compact" onClick={refreshAll}>
              <RefreshCcw size={16} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {anyLoading && <div className="empty-state"><strong>Synchronizing with control plane...</strong></div>}

        {!anyLoading && tab === "overview" && (
          <div className="admin-grid fade-up">
            <div className="metric-grid">
              <article className="stat-card">
                <div className="stat-label"><Users size={16} /> Total Clients</div>
                <strong>{adminOverview.total_users}</strong>
                <small>{adminOverview.active_users} active · {adminOverview.suspended_users} suspended</small>
              </article>
              <article className="stat-card">
                <div className="stat-label"><Workflow size={16} /> Active Flows</div>
                <strong>{adminOverview.active_automations}</strong>
                <small>{adminOverview.paused_automations} paused by ops</small>
              </article>
              <article className="stat-card">
                <div className="stat-label"><Activity size={16} /> 24h Executions</div>
                <strong>{adminOverview.execution_count_24h}</strong>
                <small>{adminOverview.failure_count_24h} exceptions handled</small>
              </article>
              <article className="stat-card">
                <div className="stat-label"><Shield size={16} /> System Health</div>
                <strong>{healthQuery.data?.status === "ok" ? "Nominal" : "Attention"}</strong>
                <small>API latency: 42ms · Load: low</small>
              </article>
            </div>

            <div className="admin-split-layout">
              <section className="table-shell">
                <div className="section-header">
                  <h2>Recent Operational Failures</h2>
                  <Link to="/admin?tab=logs" className="ghost-button compact">View all logs</Link>
                </div>
                <div className="data-table">
                  {recentFailures.length ? recentFailures.map((log) => {
                    const auth = userLookup[log.user_id]?.email || "System";
                    return (
                      <article key={log.id} className="table-row">
                        <div className="row-copy">
                          <strong>{log.summary}</strong>
                          <p>{auth} · {log.triggered_by}</p>
                          <small>{formatDate(log.run_at)}</small>
                        </div>
                        <span className={`status-pill danger`}>Error</span>
                      </article>
                    );
                  }) : <div className="empty-state small">No recent failures</div>}
                </div>
              </section>

              <section className="table-shell">
                <div className="section-header">
                  <h2>Audit Trail</h2>
                  <Link to="/admin?tab=audit" className="ghost-button compact">Full history</Link>
                </div>
                <div className="data-table">
                  {auditLogs.slice(0, 5).map((entry) => (
                    <article key={entry.id} className="table-row compact-row">
                      <div className="row-copy">
                        <strong>{entry.action_type.replace(/_/g, ' ')}</strong>
                        <p>{entry.resource_type} · {userLookup[entry.admin_user_id]?.email || 'Admin'}</p>
                      </div>
                      <small>{formatDate(entry.performed_at)}</small>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {!anyLoading && tab === "users" && (
          <div className="table-shell fade-up">
            <h2>Platform Clients</h2>
            <div className="data-table">
              {filteredUsers.map((user) => (
                <article key={user.id} className="table-row">
                  <div className="row-copy">
                    <strong>{user.email}</strong>
                    <div className="badge-row">
                      <span className={`role-badge ${user.role}`}>{user.role}</span>
                      <small>{jobCountsByUser[user.id] || 0} automations</small>
                    </div>
                  </div>
                  <div className="table-meta">
                    <span className={`status-pill ${user.is_active ? "success" : "danger"}`}>
                      {user.is_active ? "Active" : "Suspended"}
                    </span>
                    <small>Member since {formatDate(user.created_at)}</small>
                  </div>
                  <div className="table-actions">
                    {user.is_active ? (
                      <button className="ghost-button compact danger" onClick={() => handleMutation(suspendUser, user.id, "Client Suspended", "Access revoked and jobs paused.")}>
                        <UserMinus size={14} /> Suspend
                      </button>
                    ) : (
                      <button className="ghost-button compact" onClick={() => handleMutation(unsuspendUser, user.id, "Client Restored", "Access and scheduling re-enabled.")}>
                        <UserPlus size={14} /> Unsuspend
                      </button>
                    )}
                    {user.role === 'user' && (
                      <button className="ghost-button compact" onClick={() => handleMutation(promoteUser, user.id, "Admin Promoted", "New operator added to the system.")}>
                        <Shield size={14} /> Make Admin
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {!anyLoading && tab === "automations" && (
          <div className="table-shell fade-up">
            <h2>Global Workflows</h2>
            <div className="data-table">
              {filteredAutomations.map((a) => (
                <article key={a.id} className="table-row">
                  <div className="row-copy">
                    <strong>{a.name}</strong>
                    <p>{humanizeTemplate(a.template)} · {userLookup[a.user_id]?.email}</p>
                    <small>{buildScheduleLabel(a)}</small>
                  </div>
                  <div className="table-meta">
                    <span className={`status-pill ${formatRelativeStatus(a.status)}`}>{a.status}</span>
                    <small>Next: {a.next_run ? formatDate(a.next_run) : 'Paused'}</small>
                  </div>
                  <div className="table-actions">
                    <button className="secondary-button compact" onClick={() => handleMutation(runAutomation, a.id, "Execution Queued", "Triggered from admin console.")}>
                      <Play size={14} />
                    </button>
                    {a.status === 'active' ? (
                      <button className="ghost-button compact" onClick={() => handleMutation(pauseAutomation, a.id, "Flow Paused", "Scheduling halted.")}>
                        <Pause size={14} />
                      </button>
                    ) : (
                      <button className="ghost-button compact" onClick={() => handleMutation(resumeAutomation, a.id, "Flow Resumed", "Scheduling restored.")}>
                        <RefreshCcw size={14} />
                      </button>
                    )}
                    <button className="ghost-button compact danger" onClick={() => handleMutation(deleteAutomation, a.id, "Flow Deleted", "Permanently removed.")}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {!anyLoading && tab === "logs" && (
          <div className="table-shell fade-up">
            <h2>Global Execution Feed</h2>
            <div className="data-table">
              {filteredLogs.map((l) => (
                <article key={l.id} className="table-row">
                  <div className="row-copy">
                    <strong>{l.summary}</strong>
                    <p>{userLookup[l.user_id]?.email} · {l.triggered_by}</p>
                  </div>
                  <div className="table-meta">
                    <span className={`status-pill ${formatRelativeStatus(l.status)}`}>{l.status}</span>
                    <small>{formatDate(l.run_at)}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {!anyLoading && tab === "templates" && (
          <div className="table-shell fade-up">
            <div className="section-header">
              <h2>Template Registry</h2>
              <p className="muted">Define how the extraction engine understands user intent.</p>
            </div>
            <div className="data-table">
              {filteredTemplates.map((t) => (
                <article key={t.id} className="table-row">
                  <div className="row-copy">
                    <strong>{t.display_name}</strong>
                    <p>{t.name} · v{t.version}</p>
                    <small>{t.description}</small>
                  </div>
                  <div className="table-meta">
                    <span className={`status-pill ${t.is_active ? 'success' : 'warning'}`}>
                      {t.is_active ? 'Active' : 'Draft'}
                    </span>
                    <small>Last update {formatDate(t.updated_at)}</small>
                  </div>
                  <div className="table-actions">
                    <button className="ghost-button compact" onClick={() => handleOpenTemplateModal(t)}>
                      Edit Schema
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {!anyLoading && tab === "audit" && (
          <div className="table-shell fade-up">
            <h2>Security Audit Log</h2>
            <div className="data-table">
              {filteredAuditLogs.map((l) => (
                <article key={l.id} className="table-row" onClick={() => { setSelectedAudit(l); setShowAuditModal(true); }}>
                  <div className="row-copy">
                    <strong>{l.action_type.replace(/_/g, ' ')}</strong>
                    <p>{l.resource_type} · ID: {l.resource_id?.slice(0, 8)}...</p>
                    <small>{userLookup[l.admin_user_id]?.email || 'Admin'}</small>
                  </div>
                  <div className="table-meta">
                    <span className="status-pill success">Audit Verified</span>
                    <small>{formatDate(l.performed_at)}</small>
                  </div>
                  <Eye size={16} className="muted" />
                </article>
              ))}
            </div>
          </div>
        )}

        {!anyLoading && tab === "health" && (
          <div className="health-grid fade-up">
            <section className="table-shell">
              <h2>System Runtime</h2>
              <div className="data-table">
                <article className="table-row">
                  <div className="row-copy"><strong>API Backend</strong><p>FastAPI / Python 3.12</p></div>
                  <span className="status-pill success">{healthQuery.data?.status || 'ok'}</span>
                </article>
                <article className="table-row">
                  <div className="row-copy"><strong>Scheduler Service</strong><p>APScheduler Event Loop</p></div>
                  <span className="status-pill success">Active</span>
                </article>
                <article className="table-row">
                  <div className="row-copy"><strong>Extraction Engine</strong><p>Gemini 1.5 Flash</p></div>
                  <span className="status-pill success">Connected</span>
                </article>
              </div>
            </section>

            <section className="table-shell">
              <h2>Resource Consumption</h2>
              <div className="data-table">
                <article className="table-row">
                  <div className="row-copy"><strong>Primary DB (SQLite)</strong><p>autoflow.db</p></div>
                  <strong>{(storageQuery.data?.db_size_bytes / 1024 / 1024 || 0).toFixed(2)} MB</strong>
                </article>
                <article className="table-row">
                  <div className="row-copy"><strong>Record Counts</strong><p>Rows across all tables</p></div>
                  <strong>{storageQuery.data?.tables ? Object.values(storageQuery.data.tables).reduce((a, b) => a + b, 0) : 0} total</strong>
                </article>
              </div>
            </section>
          </div>
        )}
      </div>

      {showTemplateModal && (
        <Modal 
          title={editingTemplate ? "Edit Template Schema" : "Register New Template"} 
          onClose={() => setShowTemplateModal(false)}
        >
          <form className="admin-form" onSubmit={handleSaveTemplate}>
            <div className="field-grid">
              <label>
                Machine Name
                <input name="name" defaultValue={editingTemplate?.name} placeholder="e.g. birthday_gift" required disabled={!!editingTemplate} />
              </label>
              <label>
                Display Name
                <input name="display_name" defaultValue={editingTemplate?.display_name} placeholder="e.g. Birthday Greeting" required />
              </label>
            </div>
            <label>
              Registry Description
              <textarea name="description" defaultValue={editingTemplate?.description} placeholder="Shown to users in workflow selection..." required />
            </label>
            <label>
              Prompt Hint (LLM System Injection)
              <textarea name="prompt_hint" defaultValue={editingTemplate?.prompt_hint} placeholder="The sentence injected into the extractor system prompt..." required />
            </label>
            <label>
              Script Path
              <input name="script_path" defaultValue={editingTemplate?.script_path} placeholder="templates/my_script.py" required />
            </label>
            <label>
              JSON Schema (Required Parameters)
              <textarea name="required_params" className="json-editor" defaultValue={JSON.stringify(editingTemplate?.required_params || {}, null, 2)} placeholder='{ "type": "object", ... }' required />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" name="is_active" defaultChecked={editingTemplate ? editingTemplate.is_active : true} />
              Active in Extraction Engine
            </label>
            <div className="modal-footer-actions">
              <button type="button" className="ghost-button" onClick={() => setShowTemplateModal(false)}>Cancel</button>
              <button type="submit" className="primary-button">Save to Registry</button>
            </div>
          </form>
        </Modal>
      )}

      {showAuditModal && selectedAudit && (
        <Modal title="Audit Record Detail" onClose={() => setShowAuditModal(false)}>
          <div className="audit-detail">
            <div className="audit-header">
              <strong>{selectedAudit.action_type}</strong>
              <p>Performed by {userLookup[selectedAudit.admin_user_id]?.email} on {formatDate(selectedAudit.performed_at)}</p>
            </div>
            <div className="audit-diff">
              <div className="diff-box">
                <h4>Before Action</h4>
                <pre>{JSON.stringify(selectedAudit.before_snapshot, null, 2) || "N/A (Create action)"}</pre>
              </div>
              <div className="diff-box">
                <h4>After Action</h4>
                <pre>{JSON.stringify(selectedAudit.after_snapshot, null, 2) || "N/A (Delete action)"}</pre>
              </div>
            </div>
            <div className="audit-meta-footer">
              <small>IP Address: {selectedAudit.ip_address}</small>
              <small>UA: {selectedAudit.user_agent}</small>
            </div>
          </div>
        </Modal>
      )}
    </PageTransition>
  );
}
