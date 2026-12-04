<<<<<<< HEAD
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
=======
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isSameDay, getEventDate } from "../../utils/dateUtils";
import api from "../../utils/RoutingApi";
import { FiClock, FiCheckCircle, FiVideo, FiLayers, FiBell, FiZap } from "react-icons/fi";

const DayView = ({ selectedDate, events, isAdmin }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (isAdmin === undefined) {
      const fetchUser = async () => {
        try {
          const res = await api.get("/me", { withCredentials: true });
          setUser(res.data);
        } catch (err) {
          console.error("Not authenticated", err);
        }
      };
      fetchUser();
    }
  }, [isAdmin]);

  const dayEvents = events.filter(event =>
    isSameDay(getEventDate(event), selectedDate)
  );

  const handleEventClick = (event) => {
    const type = (event.event_type || "").toLowerCase();
    const effectiveIsAdmin = isAdmin !== undefined ? isAdmin : user?.role === "admin";
    const rolePath = effectiveIsAdmin ? "admin" : "user";
    let path = "";

    if (type === "task") path = `/${rolePath}/tasks`;
    else if (type === "meeting") path = `/${rolePath}/meetings`;
    else if (type === "project" || type === "projects") path = `/${rolePath}/projects`;
    else if (type === "followup" || type === "follow-up") {
      path = effectiveIsAdmin ? "/admin/leads" : "/user/leads";
    }

    if (path) {
      navigate(path, { state: { highlightId: event.id } });
    }
  };

  const getEventColors = (type) => {
    const lowerType = (type || "").toLowerCase();
    switch (lowerType) {
      case "meeting":
        return {
          bg: "bg-blue-100 text-blue-600",
          strip: "bg-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.3)]",
          icon: <FiVideo size={14} />
        };
      case "task":
        return {
          bg: "bg-emerald-100 text-emerald-600",
          strip: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]",
          icon: <FiCheckCircle size={14} />
        };
      case "followup":
      case "follow-up":
        return {
          bg: "bg-amber-100 text-amber-600",
          strip: "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]",
          icon: <FiZap size={14} />
        };
      case "reminder":
        return {
          bg: "bg-purple-100 text-purple-600",
          strip: "bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]",
          icon: <FiBell size={14} />
        };
      default:
        return {
          bg: "bg-rose-100 text-rose-600",
          strip: "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]",
          icon: <FiLayers size={14} />
        };
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    }
  };

  return (
<<<<<<< HEAD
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
=======
    <div className="mt-4 max-w-3xl mx-auto">
      {/* DATE HEADER */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-slate-100 mb-6 shadow-sm flex items-center justify-between">
        <h2 className="font-bold text-xl text-slate-800">
          {selectedDate.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h2>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider">
          {dayEvents.length} Events
        </span>
      </div>

      {/* EMPTY STATE */}
      {dayEvents.length === 0 && (
        <div className="glass-card text-slate-400 text-center py-20 rounded-3xl border border-slate-100 italic">
          No events scheduled for this day.
        </div>
      )}

      {/* EVENTS */}
      <div className="space-y-4 px-1">
        {dayEvents.map((event, index) => {
          const styles = getEventColors(event.event_type);
          return (
            <div
              key={event.id}
              onClick={() => handleEventClick(event)}
              className="flex items-stretch gap-4 p-4 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all group animate-fadeInUp cursor-pointer hover:border-blue-200 active:scale-[0.98]"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* TIME INDICATOR */}
              <div className="min-w-[80px] flex flex-col justify-center items-end border-r border-slate-100 pr-4">
                <div className="flex items-center gap-1 text-slate-400 mb-1">
                  <FiClock size={12} />
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Time</span>
                </div>
                <span className="text-sm font-bold text-slate-700">
                  {event.start_time
                    ? new Date(event.start_time).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                    : "Flexible"}
                </span>
              </div>

              {/* CONTENT */}
              <div className="flex-1 py-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`p-1 rounded-md ${styles.bg}`}>
                    {styles.icon}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{event.event_type}</span>
                </div>
                <h3 className={`text-base font-bold text-slate-800 leading-tight`}>
                  {isAdmin && event.user_name
                    ? `${event.user_name} · ${event.title}`
                    : event.title}
                </h3>
                {event.description && <p className="mt-2 text-sm text-slate-500 line-clamp-2">{event.description}</p>}
              </div>

              {/* ACTION / DECORATION STRIP */}
              <div className={`w-1.5 rounded-full ${styles.strip}`} />
            </div>
          );
        })}
      </div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

export default DayView;
