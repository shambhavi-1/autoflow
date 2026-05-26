import { ArrowRight, Play, ScrollText } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Background, Controls, MiniMap, ReactFlow, ReactFlowProvider } from "reactflow";
import { useMemo } from "react";

import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import WorkflowNode from "../components/WorkflowNode";
import { useAutomation, useAutomationLogs, useRunAutomation } from "../hooks/useAutomations";
import { buildScheduleLabel, extractErrorMessage, formatDate, humanizeTemplate } from "../utils/format";

const nodeTypes = {
  workflow: WorkflowNode,
};

export default function WorkflowPage() {
  const { id } = useParams();
  const automationQuery = useAutomation(id);
  const logsQuery = useAutomationLogs(id);
  const runAutomation = useRunAutomation();
  const { pushToast } = useToast();

  const flow = useMemo(() => {
    const automation = automationQuery.data;
    if (!automation) {
      return { nodes: [], edges: [] };
    }

    const params = automation.parameters_json || {};
    return {
      nodes: [
        {
          id: "fetch",
          type: "workflow",
          position: { x: 40, y: 120 },
          data: {
            step: "1",
            title: automation.data_source_type === "google_sheets" ? "Fetch Google Sheets data" : "Fetch CSV data",
            description: automation.data_source_path,
            caption: "Data Source",
            variant: "fetch",
          },
        },
        {
          id: "check",
          type: "workflow",
          position: { x: 330, y: 120 },
          data: {
            step: "2",
            title: "Check business rule",
            description:
              params.template === "low_stock_alert"
                ? `Threshold: ${params.threshold}`
                : `Template: ${humanizeTemplate(automation.template)}`,
            caption: "Condition",
            variant: "check",
          },
        },
        {
          id: "act",
          type: "workflow",
          position: { x: 630, y: 120 },
          data: {
            step: "3",
            title: "Act on matches",
            description: params.message_template || params.recipient_email || "Dispatch notifications or reports",
            caption: "Action",
            variant: "act",
          },
        },
        {
          id: "log",
          type: "workflow",
          position: { x: 920, y: 120 },
          data: {
            step: "4",
            title: "Record proof",
            description: "Execution logs are persisted and streamed live over SSE.",
            caption: "Log",
            variant: "log",
          },
        },
      ],
      edges: [
        { id: "e1", source: "fetch", target: "check", type: "smoothstep", animated: true },
        { id: "e2", source: "check", target: "act", type: "smoothstep", animated: true },
        { id: "e3", source: "act", target: "log", type: "smoothstep", animated: true },
      ],
    };
  }, [automationQuery.data]);

  async function handleRun() {
    try {
      await runAutomation.mutateAsync(id);
      pushToast({
        title: "Run queued",
        message: "The workflow is now sending fresh events to the proof panel.",
        tone: "success",
      });
    } catch (error) {
      pushToast({
        title: "Unable to run automation",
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

  const automation = automationQuery.data;
  const latestLog = logsQuery.data?.[0];

  return (
    <PageTransition>
      <section className="page-stack">
        <header className="dashboard-hero">
          <div className="hero-content">
            <span className="eyebrow">Workflow Visualizer</span>
            <h1>{automation.name}</h1>
            <p>{automation.sentence}</p>
          </div>
          <div className="hero-actions">
            <button className="primary-button" type="button" onClick={handleRun}>
              <Play size={16} />
              Run now
            </button>
            <Link className="secondary-button" to={`/automation/${automation.id}/logs`}>
              <ScrollText size={16} />
              Open logs
            </Link>
          </div>
        </header>

        <div className="workflow-layout">
          <section className="panel workflow-canvas-panel">
            <div className="schedule-banner">
              <strong>Schedule</strong>
              <span>{buildScheduleLabel(automation)}</span>
            </div>

            <div className="canvas-shell">
              <ReactFlowProvider>
                <ReactFlow
                  nodes={flow.nodes}
                  edges={flow.edges}
                  nodeTypes={nodeTypes}
                  fitView
                  attributionPosition="bottom-left"
                  proOptions={{ hideAttribution: true }}
                >
                  <MiniMap pannable zoomable />
                  <Controls />
                  <Background gap={20} size={1} />
                </ReactFlow>
              </ReactFlowProvider>
            </div>
          </section>

          <aside className="panel workflow-sidebar">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow">Node summary</span>
                <h2>Automation details</h2>
              </div>
            </div>

            <dl className="details-list">
              <div>
                <dt>Template</dt>
                <dd>{humanizeTemplate(automation.template)}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDate(automation.created_at)}</dd>
              </div>
              <div>
                <dt>Last run</dt>
                <dd>{formatDate(automation.last_run)}</dd>
              </div>
              <div>
                <dt>Latest summary</dt>
                <dd>{latestLog?.summary || "No execution log yet."}</dd>
              </div>
            </dl>

            <div className="mini-panel">
              <strong>How the canvas maps to the backend</strong>
              <p>Fetch uses the uploaded source, Check mirrors template parameters, Act calls the delivery layer, and Log streams back through SSE.</p>
            </div>

            <Link className="primary-button full-width" to={`/automation/${automation.id}/logs`}>
              <span>See live proof panel</span>
              <ArrowRight size={16} />
            </Link>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
