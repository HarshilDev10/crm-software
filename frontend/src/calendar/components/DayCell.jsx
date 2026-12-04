<<<<<<< HEAD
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
=======
import React, { useEffect, useState } from "react";
import api from "../../utils/RoutingApi";
import { useNavigate } from "react-router-dom";
import { isToday } from "../../utils/dateUtils";

const DayCell = ({ date, dayEvents, isTodayProp, isCurrentMonth, isAdmin }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Only fetch if isAdmin prop is not provided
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

  const dateIsToday = isTodayProp ?? isToday(date);
  const dateIsCurrentMonth = isCurrentMonth ?? true;

  const handleEventClick = (event) => {
    const type = (event.event_type || "").toLowerCase();
    const effectiveIsAdmin = isAdmin !== undefined ? isAdmin : user?.role === "admin";
    const rolePath = effectiveIsAdmin ? "admin" : "user";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    let path = "";

    if (type === "task") path = `/${rolePath}/tasks`;
    else if (type === "meeting") path = `/${rolePath}/meetings`;
    else if (type === "project" || type === "projects") path = `/${rolePath}/projects`;
<<<<<<< HEAD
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
=======
    else if (type === "followup" || type === "follow-up") {
      path = effectiveIsAdmin ? "/admin/leads" : "/user/leads";
    }

    if (path) {
      navigate(path, { state: { highlightId: event.id } });
    }
  };

  const handleDayClick = (e) => {
    e.stopPropagation();
    const effectiveIsAdmin = isAdmin !== undefined ? isAdmin : user?.role === "admin";
    const rolePath = effectiveIsAdmin ? "admin" : "user";
    navigate(`/${rolePath}/tasks`);
  };

  const getEventStyles = (type) => {
    const lowerType = (type || "").toLowerCase();
    switch (lowerType) {
      case "meeting":
        return "bg-blue-50 text-blue-700 border-blue-100 shadow-[0_0_10px_rgba(37,99,235,0.05)]";
      case "task":
        return "bg-emerald-50 text-emerald-700 border-emerald-100 shadow-[0_0_10px_rgba(16,185,129,0.05)]";
      case "followup":
      case "follow-up":
        return "bg-amber-50 text-amber-700 border-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.05)]";
      case "reminder":
        return "bg-purple-50 text-purple-700 border-purple-100 shadow-[0_0_10px_rgba(168,85,247,0.05)]";
      case "project":
      case "projects":
        return "bg-indigo-50 text-indigo-700 border-indigo-100 shadow-[0_0_10px_rgba(79,70,229,0.05)]";
      default:
        return "bg-rose-50 text-rose-700 border-rose-100";
    }
  };

  const getDotColor = (type) => {
    const lowerType = (type || "").toLowerCase();
    switch (lowerType) {
      case "meeting": return "bg-blue-500";
      case "task": return "bg-emerald-500";
      case "followup":
      case "follow-up": return "bg-amber-500";
      case "reminder": return "bg-purple-500";
      case "project":
      case "projects": return "bg-indigo-500";
      default: return "bg-rose-500";
    }
  };

  const renderEventChip = (event) => {
    const effectiveIsAdminForDisplay = isAdmin !== undefined ? isAdmin : user?.role === "admin";

    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          handleEventClick(event);
        }}
        key={event.id}
        title={`${event.event_type}: ${event.title}`}
        className={`
          hidden sm:block
          text-[9px] md:text-[11px]
          px-1.5 py-0.5
          rounded-md sm:rounded-lg
          truncate
          font-bold
          cursor-pointer
          transition-all
          hover:scale-[1.02]
          border
          ${getEventStyles(event.event_type)}
        `}
      >
        {effectiveIsAdminForDisplay && event.user_name
          ? `${event.user_name}: ${event.title}`
          : event.title}
      </div>
    );
  };

  return (
    <div className="relative h-full overflow-hidden flex flex-col">
      {/* DATE NUMBER */}
      <div className="flex justify-between items-center mb-0 sm:mb-1">
        <span
          onClick={handleDayClick}
          className={`
            text-[10px] sm:text-sm font-bold w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center rounded-md sm:rounded-lg transition-colors cursor-pointer hover:bg-blue-100/50
            ${dateIsToday ? "bg-blue-600 text-white shadow-md sm:shadow-lg shadow-blue-200 scale-105 sm:scale-110" : "text-slate-700"}
            ${!dateIsCurrentMonth ? "opacity-30" : ""}
          `}
        >
          {date.getDate()}
        </span>
      </div>

      {/* EVENTS */}
      <div className="mt-0 sm:mt-1 space-y-0.5 sm:space-y-1 flex-1">
        {/* MOBILE DOT INDICATORS */}
        <div className="flex flex-wrap gap-0.5 sm:hidden mt-0.5">
          {dayEvents.slice(0, 3).map((event, i) => (
            <div
              key={i}
              className={`w-1 h-1 rounded-full ${getDotColor(event.event_type)}`}
            ></div>
          ))}
        </div>

        {/* TABLET/DESKTOP TEXT CHIPS */}
        {dayEvents.slice(0, 2).map((event) => renderEventChip(event))}

        {/* + MORE */}
        {dayEvents.length > 2 && (
          <div className="hidden sm:block text-[8px] md:text-[9px] font-bold text-slate-400 pl-1">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            +{dayEvents.length - 2} more
          </div>
        )}
      </div>
<<<<<<< HEAD
=======

      {/* EVENT COUNT BADGE (Hover only) */}
      {dayEvents.length > 0 && (
        <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-md border border-blue-100">
            {dayEvents.length} Items
          </span>
        </div>
      )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

export default DayCell;
