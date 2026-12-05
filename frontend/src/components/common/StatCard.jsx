import { Link } from "react-router-dom";

// Refined neutral-card themes with subtle icon tint and text footer accents
const CARD_THEMES = {
  blue: {
    iconBg: "bg-blue-50 text-blue-600 border-blue-100",
    linkText: "text-blue-600",
  },
  emerald: {
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
    linkText: "text-emerald-600",
  },
  rose: {
    iconBg: "bg-rose-50 text-rose-600 border-rose-100",
    linkText: "text-rose-600",
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-600 border-amber-100",
    linkText: "text-amber-600",
  },
  indigo: {
    iconBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
    linkText: "text-indigo-600",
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
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 truncate">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl border ${theme.iconBg} flex items-center justify-center shrink-0`}
          >
            <Icon size={18} />
          </div>
        )}
      </div>

      {(subtitle || badgeText) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 truncate">{subtitle}</span>
          {badgeText && (
            <span className={`font-semibold whitespace-nowrap ${theme.linkText}`}>
              {badgeText}
            </span>
          )}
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
