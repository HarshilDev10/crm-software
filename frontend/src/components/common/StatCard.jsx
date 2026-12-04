import { Link } from "react-router-dom";

// Static style lookup for each accent color
const CARD_THEMES = {
  blue: {
    border: "border-l-blue-600",
    iconBg: "bg-blue-50 text-blue-600",
    pill: "bg-blue-50 text-blue-700",
  },
  emerald: {
    border: "border-l-emerald-600",
    iconBg: "bg-emerald-50 text-emerald-600",
    pill: "bg-emerald-50 text-emerald-700",
  },
  rose: {
    border: "border-l-rose-600",
    iconBg: "bg-rose-50 text-rose-600",
    pill: "bg-rose-50 text-rose-700",
  },
  amber: {
    border: "border-l-amber-500",
    iconBg: "bg-amber-50 text-amber-600",
    pill: "bg-amber-50 text-amber-700",
  },
  indigo: {
    border: "border-l-indigo-600",
    iconBg: "bg-indigo-50 text-indigo-600",
    pill: "bg-indigo-50 text-indigo-700",
  },
};

const StatCard = ({
  title,
  value,
  subtitle,
  badgeText,
  icon: Icon,
  color = "blue",
  onClick,
  to,
}) => {
  const theme = CARD_THEMES[color] || CARD_THEMES.blue;

  const content = (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 border-l-4 ${theme.border} p-5 shadow-sm hover:shadow-md transition-all h-full flex flex-col justify-between`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>

        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl ${theme.iconBg} flex items-center justify-center shrink-0`}
          >
            <Icon size={20} />
          </div>
        )}
      </div>

      {badgeText && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-lg ${theme.pill}`}>
            {badgeText}
          </span>
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full">
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full text-left h-full cursor-pointer">
        {content}
      </button>
    );
  }

  return content;
};

export default StatCard;

