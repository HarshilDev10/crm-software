<<<<<<< HEAD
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
=======
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiClock, FiCalendar, FiSearch, FiMenu } from 'react-icons/fi';
import { isSameDay, isToday } from '../../utils/dateUtils';

const MobileCalendar = ({ currentMonth, days, selectedDate, onDateClick, onMonthChange, events = [] }) => {
    const navigate = useNavigate();
    const monthName = currentMonth.toLocaleString('default', { month: 'long' });
    const year = currentMonth.getFullYear();

    // Get events for selected date
    const selectedDateEvents = events.filter(event => {
        const dateToCompare = event.due_date || event.start_date || event.date || event.start_datetime;
        if (!dateToCompare) return false;
        const eventDate = new Date(dateToCompare);
        return isSameDay(eventDate, selectedDate);
    });

    return (
        <div className="flex flex-col h-full bg-slate-50 animate-fadeIn font-sans">
            {/* PROFESSIONAL HEADER */}
            <div className="bg-white px-6 py-6 border-b border-slate-200">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-100">
                            <FiCalendar size={18} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Calendar</h2>
                    </div>
                    <div className="flex gap-3">
                        <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors"><FiSearch size={20} /></button>
                        <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors"><FiMenu size={20} /></button>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-2xl font-black text-slate-800 tracking-tight">{monthName}</span>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{year}</span>
                    </div>
                    <div className="flex items-center bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                        <button
                            onClick={() => onMonthChange(-1)}
                            className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600"
                        >
                            <FiChevronLeft size={20} />
                        </button>
                        <div className="w-px h-4 bg-slate-200 mx-1"></div>
                        <button
                            onClick={() => onMonthChange(1)}
                            className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600"
                        >
                            <FiChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="px-4 py-8 bg-white">
                {/* WEEKDAY HEADERS */}
                <div className="grid grid-cols-7 mb-4">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                        <div key={i} className="text-center">
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{day}</span>
                        </div>
                    ))}
                </div>

                {/* SUBTLE CIRCULAR GRID */}
                <div className="grid grid-cols-7 gap-y-4">
                    {days.map((day, i) => {
                        const isSel = isSameDay(day, selectedDate);
                        const isTod = isToday(day);
                        const isCurrMonth = day.getMonth() === currentMonth.getMonth();
                        const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                        return (
                            <div key={i} className="flex justify-center items-center relative py-1">
                                <button
                                    onClick={() => onDateClick(day)}
                                    className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm transition-all duration-300 relative
                    ${isSel ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : isTod ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50'}
                    ${!isCurrMonth ? 'opacity-20' : ''}
                    ${isWeekend && !isSel && isCurrMonth ? 'text-rose-500' : isCurrMonth ? 'text-slate-700 font-bold' : ''}
                  `}
                                >
                                    {day.getDate()}

                                    {/* Subtle Event Indicator */}
                                    {!isSel && isCurrMonth && events.some(e => isSameDay(new Date(e.due_date || e.start_date || e.date || e.start_datetime), day)) && (
                                        <span className="absolute bottom-1 w-1 h-1 rounded-full bg-slate-200"></span>
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* STREAMLINED EVENTS LIST */}
            <div className="flex-1 px-6 py-8 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Events for {selectedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</h3>
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-black tracking-tight">{selectedDateEvents.length} Items</span>
                </div>

                <div className="space-y-4 pb-12">
                    {selectedDateEvents.length > 0 ? (
                        selectedDateEvents.map((event, i) => {
                            const eventTime = event.start_datetime ? new Date(event.start_datetime) : null;
                            const timeStr = eventTime ? eventTime.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true
                            }) : "All Day";

                            const getNavigationPath = () => {
                                const type = (event.event_type || "").toLowerCase();
                                if (type.includes("lead")) return "/user/leads";
                                if (type.includes("task")) return "/user/tasks";
                                if (type.includes("project")) return "/user/projects";
                                if (type.includes("meeting")) return "/user/meetings";
                                if (type.includes("followup")) return "/user/followups";
                                return null;
                            };

                            const navPath = getNavigationPath();

                            return (
                                <div
                                    key={i}
                                    onClick={() => navPath && navigate(navPath)}
                                    className={`group bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-100 transition-all flex flex-col gap-3 ${navPath ? 'cursor-pointer active:scale-95' : ''}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-slate-800 leading-tight flex-1 group-hover:text-blue-600 transition-colors uppercase">{event.title}</h4>
                                        <span className={`text-[10px] font-black tracking-widest ml-4 px-2 py-0.5 rounded bg-slate-50 text-slate-400 border border-slate-100 uppercase`}>
                                            {event.event_type || event.status || 'Active'}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                                        <div className="flex items-center gap-1.5">
                                            <FiClock className="text-slate-300" />
                                            <span>{timeStr}</span>
                                        </div>
                                        {navPath && (
                                            <div className="ml-auto text-[9px] text-blue-500 font-black uppercase tracking-widest bg-blue-50 px-2 py-1 rounded">
                                                Go to {navPath.split('/').pop()}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-slate-300 border-2 border-dashed border-slate-100 rounded-[2rem]">
                            <FiClock size={32} className="mb-3 opacity-20" />
                            <p className="text-xs font-bold italic">No events scheduled</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
};

export default MobileCalendar;
