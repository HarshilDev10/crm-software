import { useNavigate } from "react-router-dom";
import { isToday } from "../../utils/dateUtils";

const EVENT_CHIP_STYLES = {
  meeting: "bg-blue-50 text-blue-700 border-blue-200",
  task: "bg-emerald-50 text-emerald-700 border-emerald-200",
  followup: "bg-amber-50 text-amber-700 border-amber-200",
  reminder: "bg-purple-50 text-purple-700 border-purple-200",
  project: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const DayCell = ({ date, dayEvents, isTodayProp, isCurrentMonth, isAdmin }) => {
  const navigate = useNavigate();
  const dateIsToday = isTodayProp ?? isToday(date);
  const rolePath = isAdmin ? "admin" : "user";

  const handleEventClick = (event) => {
    const type = (event.event_type || "").toLowerCase();
    let path = "";

    if (type === "task") path = `/${rolePath}/tasks`;
    else if (type === "meeting") path = `/${rolePath}/meetings`;
    else if (type === "project" || type === "projects") path = `/${rolePath}/projects`;
    else if (type === "followup" || type === "follow-up") path = `/${rolePath}/leads`;

    if (path) {
      navigate(path, { state: { highlightId: event.reference_id || event.id } });
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center mb-1">
        <span
          className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-lg ${
            dateIsToday ? "bg-blue-600 text-white" : "text-slate-700"
          } ${!isCurrentMonth ? "opacity-40" : ""}`}
        >
          {date.getDate()}
        </span>
        {dayEvents.length > 0 && (
          <span className="text-[10px] font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
            {dayEvents.length}
          </span>
        )}
      </div>

      <div className="space-y-1 flex-1 overflow-hidden">
        {dayEvents.slice(0, 2).map((event) => {
          const styleClass =
            EVENT_CHIP_STYLES[(event.event_type || "").toLowerCase()] ||
            "bg-slate-100 text-slate-700 border-slate-200";
          return (
            <div
              key={event.id}
              onClick={(e) => {
                e.stopPropagation();
                handleEventClick(event);
              }}
              title={event.title}
              className={`text-[11px] px-1.5 py-0.5 rounded-md truncate font-semibold border cursor-pointer ${styleClass}`}
            >
              {isAdmin && event.user_name ? `${event.user_name}: ${event.title}` : event.title}
            </div>
          );
        })}

        {dayEvents.length > 2 && (
          <div className="text-[10px] font-semibold text-slate-400 pl-1">
            +{dayEvents.length - 2} more
          </div>
        )}
      </div>
    </div>
  );
};

export default DayCell;
