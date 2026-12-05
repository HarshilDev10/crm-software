import { useNavigate } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiClock, FiCalendar } from "react-icons/fi";
import { isSameDay, isToday } from "../../utils/dateUtils";

const MobileCalendar = ({
  currentMonth,
  days,
  selectedDate,
  onDateClick,
  onMonthChange,
  events = [],
  isAdmin = false,
}) => {
  const navigate = useNavigate();
  const monthName = currentMonth.toLocaleString("default", { month: "long" });
  const year = currentMonth.getFullYear();
  const rolePrefix = isAdmin ? "admin" : "user";

  const selectedDateEvents = events.filter((event) => {
    const dateToCompare = event.due_date || event.start_date || event.date || event.start_datetime;
    if (!dateToCompare) return false;
    return isSameDay(new Date(dateToCompare), selectedDate);
  });

  const getNavigationPath = (event) => {
    const type = (event.event_type || "").toLowerCase();
    if (type.includes("task")) return `/${rolePrefix}/tasks`;
    if (type.includes("project")) return `/${rolePrefix}/projects`;
    if (type.includes("meeting")) return `/${rolePrefix}/meetings`;
    if (type.includes("followup")) return `/${rolePrefix}/leads`;
    return null;
  };

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Month Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FiCalendar size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">{monthName}</h2>
            <p className="text-xs text-slate-500">{year}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => onMonthChange(-1)}
            aria-label="Previous month"
            className="p-1.5 rounded-lg hover:bg-white text-slate-600"
          >
            <FiChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(1)}
            aria-label="Next month"
            className="p-1.5 rounded-lg hover:bg-white text-slate-600"
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-3 border-b border-slate-100">
        <div className="grid grid-cols-7 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, idx) => (
            <div key={idx} className="text-center text-[11px] font-bold text-slate-400">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1.5">
          {days.map((day, idx) => {
            const isSel = isSameDay(day, selectedDate);
            const isTod = isToday(day);
            const isCurrMonth = day.getMonth() === currentMonth.getMonth();
            const hasEvents =
              isCurrMonth &&
              events.some((e) =>
                isSameDay(new Date(e.due_date || e.start_date || e.date || e.start_datetime), day)
              );

            return (
              <div key={idx} className="flex justify-center">
                <button
                  type="button"
                  onClick={() => onDateClick(day)}
                  className={`relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                    isSel
                      ? "bg-blue-600 text-white"
                      : isTod
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-700 hover:bg-slate-100"
                  } ${!isCurrMonth ? "opacity-30" : ""}`}
                >
                  {day.getDate()}
                  {!isSel && hasEvents && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-blue-500" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Events */}
      <div className="p-4 bg-slate-50/70 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Events for{" "}
            {selectedDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </h3>
          <span className="text-xs font-semibold text-slate-600">
            {selectedDateEvents.length} Items
          </span>
        </div>

        {selectedDateEvents.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-6">No events scheduled</p>
        ) : (
          <div className="space-y-2.5">
            {selectedDateEvents.map((event) => {
              const navPath = getNavigationPath(event);
              const eventTime = event.start_datetime
                ? new Date(event.start_datetime).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })
                : "All Day";

              return (
                <div
                  key={event.id}
                  onClick={() =>
                    navPath &&
                    navigate(navPath, { state: { highlightId: event.reference_id || event.id } })
                  }
                  className={`bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1.5 ${
                    navPath ? "cursor-pointer hover:border-blue-300" : ""
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-semibold text-sm text-slate-800">{event.title}</h4>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                      {event.event_type || "Event"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <FiClock size={12} />
                    <span>{eventTime}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileCalendar;
