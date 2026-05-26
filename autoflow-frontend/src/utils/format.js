export function formatDate(value, options = {}) {
  if (!value) {
    return "Not available";
  }

  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: options.time === false ? undefined : "short",
    }).format(new Date(value));
  } catch {
    return String(value);
  }
}

export function formatRelativeStatus(status) {
  const palette = {
    active: "success",
    paused: "warning",
    deleted: "danger",
    queued: "info",
    success: "success",
    failed: "danger",
  };
  return palette[status] || "neutral";
}

export function humanizeTemplate(template) {
  return String(template || "")
    .split("_")
    .filter(Boolean)
    .map((segment) => segment[0]?.toUpperCase() + segment.slice(1))
    .join(" ");
}

export function extractErrorMessage(error) {
  return (
    error?.response?.data?.detail?.[0]?.msg ||
    error?.response?.data?.detail ||
    error?.message ||
    "Something went wrong."
  );
}

export function buildScheduleLabel(automation) {
  const schedule = automation?.parameters_json?.schedule;
  if (!schedule) {
    return automation?.cron_expression || "Schedule not available";
  }
  if (schedule.type === "interval") {
    return `Every ${schedule.interval_minutes || 1440} minute(s)`;
  }
  const timeLabel = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, schedule.hour ?? 0, schedule.minute ?? 0));

  if (schedule.month && schedule.day_of_month) {
    const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long" }).format(
      new Date(2000, (schedule.month || 1) - 1, 1),
    );
    return `Every year on ${monthLabel} ${schedule.day_of_month} at ${timeLabel}`;
  }

  if (schedule.day_of_month) {
    return `Every month on day ${schedule.day_of_month} at ${timeLabel}`;
  }

  if (schedule.day_of_week) {
    return `Every ${humanizeDayOfWeek(schedule.day_of_week)} at ${timeLabel}`;
  }

  return `Every day at ${timeLabel}`;
}

function humanizeDayOfWeek(value) {
  const labelMap = {
    mon: "Monday",
    tue: "Tuesday",
    wed: "Wednesday",
    thu: "Thursday",
    fri: "Friday",
    sat: "Saturday",
    sun: "Sunday",
    "mon-fri": "weekday",
    "sat,sun": "weekend",
  };

  return String(value)
    .split(",")
    .map((segment) => labelMap[segment] || segment)
    .join(", ");
}

export function summarizeAutomation(automation) {
  const params = automation?.parameters_json || {};
  if (params.overdue_days) {
    return `Checks overdue balances after ${params.overdue_days} day(s).`;
  }
  if (params.threshold) {
    return `Alerts when ${params.quantity_column || "inventory"} drops below ${params.threshold}.`;
  }
  if (params.report_title) {
    return `Builds "${params.report_title}" and sends a scheduled report.`;
  }
  return "Natural-language automation assembled from your prompt.";
}
