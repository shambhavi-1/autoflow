import { motion } from "framer-motion";
import { CheckCircle2, Clock, FileText, Filter, Loader2, Mail, MessageSquare, Rocket, Zap } from "lucide-react";

const TEMPLATE_INFO = {
  overdue_reminder: {
    icon: MessageSquare,
    color: "#6366f1",
    label: "Overdue Reminder",
    description: "Sends Telegram messages and/or emails to overdue customers",
  },
  low_stock_alert: {
    icon: Zap,
    color: "#f59e0b",
    label: "Low Stock Alert",
    description: "Emails an alert when inventory drops below the threshold",
  },
  weekly_report: {
    icon: FileText,
    color: "#10b981",
    label: "Weekly Report",
    description: "Generates and emails a PDF summary of your data",
  },
};

function formatSchedule(schedule) {
  if (!schedule) return "Not configured";
  if (schedule.type === "interval") {
    const mins = schedule.interval_minutes || 1440;
    if (mins >= 1440) return `Every ${Math.round(mins / 1440)} day(s)`;
    if (mins >= 60) return `Every ${Math.round(mins / 60)} hour(s)`;
    return `Every ${mins} minute(s)`;
  }
  const time = `${String(schedule.hour ?? 9).padStart(2, "0")}:${String(schedule.minute ?? 0).padStart(2, "0")}`;
  if (schedule.day_of_week) return `${schedule.day_of_week.toUpperCase()} at ${time}`;
  if (schedule.day_of_month) return `Day ${schedule.day_of_month} of month at ${time}`;
  return `Daily at ${time}`;
}

export default function DryRunPreview({ recipe, onDeploy, isDeploying }) {
  if (!recipe) return null;

  const info = TEMPLATE_INFO[recipe.template] || {
    icon: Zap,
    color: "#6366f1",
    label: recipe.template,
    description: "",
  };
  const Icon = info.icon;

  return (
    <motion.div
      className="dryrun-card"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="dryrun-header">
        <div className="dryrun-icon" style={{ background: `${info.color}18`, color: info.color }}>
          <Icon size={20} />
        </div>
        <div>
          <h3>{info.label}</h3>
          <p className="dryrun-desc">{info.description}</p>
        </div>
      </div>

      <div className="dryrun-pipeline">
        <PipelineStep
          icon={<FileText size={14} />}
          label="Source"
          value={recipe.sheet_path ? "CSV / Sheet attached" : "Waiting for data"}
          color="#6366f1"
        />
        <div className="pipeline-arrow">→</div>
        <PipelineStep
          icon={<Filter size={14} />}
          label="Filter"
          value={getFilterDescription(recipe)}
          color="#f59e0b"
        />
        <div className="pipeline-arrow">→</div>
        <PipelineStep
          icon={<Mail size={14} />}
          label="Action"
          value={getActionDescription(recipe)}
          color="#10b981"
        />
      </div>

      <div className="dryrun-details">
        <div className="dryrun-detail-row">
          <Clock size={14} />
          <span>Schedule: <strong>{formatSchedule(recipe.schedule)}</strong></span>
        </div>
        {recipe.overdue_days && (
          <div className="dryrun-detail-row">
            <CheckCircle2 size={14} />
            <span>Trigger after <strong>{recipe.overdue_days} days</strong> overdue</span>
          </div>
        )}
        {recipe.threshold && (
          <div className="dryrun-detail-row">
            <CheckCircle2 size={14} />
            <span>Alert when quantity below <strong>{recipe.threshold}</strong></span>
          </div>
        )}
        {recipe.recipient_email && (
          <div className="dryrun-detail-row">
            <Mail size={14} />
            <span>Send to: <strong>{recipe.recipient_email}</strong></span>
          </div>
        )}
      </div>

      <button
        className="deploy-button"
        onClick={onDeploy}
        disabled={isDeploying}
      >
        {isDeploying ? (
          <>
            <Loader2 size={16} className="spin-icon" />
            <span>Deploying...</span>
          </>
        ) : (
          <>
            <Rocket size={16} />
            <span>Deploy Automation</span>
          </>
        )}
      </button>
    </motion.div>
  );
}

function PipelineStep({ icon, label, value, color }) {
  return (
    <div className="pipeline-step" style={{ borderColor: `${color}30` }}>
      <div className="pipeline-step-icon" style={{ color }}>{icon}</div>
      <div>
        <div className="pipeline-label">{label}</div>
        <div className="pipeline-value">{value}</div>
      </div>
    </div>
  );
}

function getFilterDescription(recipe) {
  if (recipe.template === "overdue_reminder") {
    return `Overdue > ${recipe.overdue_days || 7} days`;
  }
  if (recipe.template === "low_stock_alert") {
    return `${recipe.quantity_column || "quantity"} < ${recipe.threshold || 10}`;
  }
  return "All rows";
}

function getActionDescription(recipe) {
  if (recipe.template === "overdue_reminder") {
    return "Telegram + Email reminders";
  }
  if (recipe.template === "low_stock_alert") {
    return `Email alert to ${recipe.recipient_email || "configured address"}`;
  }
  if (recipe.template === "weekly_report") {
    return `PDF report to ${recipe.recipient_email || "configured address"}`;
  }
  return "Execute automation";
}
