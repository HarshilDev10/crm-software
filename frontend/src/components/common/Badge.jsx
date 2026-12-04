// Static Tailwind color map so unused dynamic class names are never stripped during build
const COLOR_STYLES = {
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
};

// Map common CRM statuses and priorities automatically when no explicit color is passed
function getStatusColor(value) {
  const normalized = String(value || "").toUpperCase();
  if (["CONVERTED", "COMPLETED", "APPROVED", "ACTIVE", "PRESENT", "SENT"].includes(normalized)) {
    return "emerald";
  }
  if (["LOST", "REJECTED", "CANCELLED", "INACTIVE", "URGENT", "FAILED", "ABSENT"].includes(normalized)) {
    return "rose";
  }
  if (["IN_PROGRESS", "STARTED", "WORKING", "PENDING", "LATE", "HALF_DAY", "HIGH", "BUSY"].includes(normalized)) {
    return "amber";
  }
  if (["FOLLOW_UP", "SCHEDULED", "MEDIUM"].includes(normalized)) {
    return "indigo";
  }
  if (["CLOSED", "LOW", "NO_ANSWER"].includes(normalized)) {
    return "slate";
  }
  return "blue";
}

const Badge = ({ children, color }) => {
  const chosenColor = color || getStatusColor(children);
  const styleClass = COLOR_STYLES[chosenColor] || COLOR_STYLES.blue;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${styleClass}`}
    >
      {children}
    </span>
  );
};

export default Badge;
