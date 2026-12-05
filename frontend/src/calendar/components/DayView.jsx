import { useNavigate } from "react-router-dom";
import { isSameDay, getEventDate } from "../../utils/dateUtils";
import { FiClock, FiCheckCircle, FiVideo, FiLayers, FiBell, FiZap } from "react-icons/fi";
import EmptyState from "../../components/common/EmptyState";

const EVENT_COLORS = {
  meeting: { bg: "bg-blue-50 text-blue-600", icon: FiVideo },
  task: { bg: "bg-emerald-50 text-emerald-600", icon: FiCheckCircle },
  followup: { bg: "bg-amber-50 text-amber-600", icon: FiZap },
  reminder: { bg: "bg-purple-50 text-purple-600", icon: FiBell },
  project: { bg: "bg-indigo-50 text-indigo-600", icon: FiLayers },
};

const DayView = ({ selectedDate, events, isAdmin }) => {
  const navigate = useNavigate();
  const rolePath = isAdmin ? "admin" : "user";

  const dayEvents = events.filter((event) => isSameDay(getEventDate(event), selectedDate));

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
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-slate-800">
            {selectedDate.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </h3>
          <p className="text-xs text-slate-500">{dayEvents.length} scheduled event(s)</p>
        </div>
      </div>

      {dayEvents.length === 0 ? (
        <EmptyState title="No events on this day" />
      ) : (
        <div className="space-y-3">
          {dayEvents.map((event) => {
            const typeKey = (event.event_type || "").toLowerCase();
            const theme = EVENT_COLORS[typeKey] || { bg: "bg-slate-100 text-slate-600", icon: FiLayers };
            const IconComponent = theme.icon;

            return (
              <div
                key={event.id}
                onClick={() => handleEventClick(event)}
                className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 bg-white flex items-center justify-between gap-4 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl ${theme.bg} flex items-center justify-center shrink-0`}>
                    <IconComponent size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-slate-800 truncate">{event.title}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <FiClock size={12} />
                      {new Date(event.start_datetime).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {isAdmin && event.user_name ? ` • ${event.user_name}` : ""}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold uppercase text-slate-500">{typeKey}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DayView;
