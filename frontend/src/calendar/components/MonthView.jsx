<<<<<<< HEAD
import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import DayCell from "./DayCell";
import DayView from "./DayView";
import MobileCalendar from "./MobileCalendar";
import { getMonthGrid, isToday, isSameDay, getEventDate } from "../../utils/dateUtils";
import api from "../../utils/RoutingApi";
import PageHeader from "../../components/common/PageHeader";

// Unified calendar view used by both Admin (team events) and Employee (personal events)
const MonthView = ({ isAdmin = false }) => {
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewType, setViewType] = useState("month");
=======
import React, { useEffect, useState } from "react";
import DayCell from "./DayCell";
import {
  getMonthGrid,
  isToday,
  isSameDay,
  getEventDate,
} from "../../utils/dateUtils";
import api from "../../utils/RoutingApi";
import '../../../src/index.css'
import DayView from "./DayView";
import MobileCalendar from "./MobileCalendar";
import { FiChevronLeft, FiChevronRight, FiCalendar, FiSearch, FiLayers, FiActivity } from "react-icons/fi";


const MonthView = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewType, setViewType] = useState('month');
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
<<<<<<< HEAD
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const endpoint = isAdmin ? "/admin/calendar/events" : "/user/calendar/events";

    api
      .get(endpoint)
      .then((response) => {
        if (!cancelled) {
          setEvents(response.data || []);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch calendar events:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

=======
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthDays = getMonthGrid(year, month);

  const isOverdueDay = (date, dayEvents) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dayEvents.length > 0 && date < today;
  };

<<<<<<< HEAD
=======
  const fetchEvents = async () => {
    try {
      const response = await api.get("/admin/calendar/events");
      setEvents(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  if (isMobile) {
    return (
      <MobileCalendar
        currentMonth={currentDate}
        days={monthDays}
        selectedDate={selectedDate}
        onDateClick={setSelectedDate}
        onMonthChange={(offset) => {
<<<<<<< HEAD
          const next = new Date(currentDate);
          next.setMonth(currentDate.getMonth() + offset);
          setCurrentDate(next);
        }}
        events={events}
        isAdmin={isAdmin}
=======
          const newDate = new Date(currentDate);
          newDate.setMonth(currentDate.getMonth() + offset);
          setCurrentDate(newDate);
        }}
        events={events}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      />
    );
  }

  return (
<<<<<<< HEAD
    <div>
      <PageHeader
        title={isAdmin ? "Team Calendar" : "My Calendar"}
        subtitle="Track scheduled meetings, task due dates, follow-ups, and project deadlines."
        actions={
          <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
            <button
              type="button"
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
              aria-label="Previous month"
            >
              <FiChevronLeft size={18} />
            </button>

            <span className="font-bold text-slate-800 text-sm min-w-[130px] text-center">
              {currentDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </span>

            <button
              type="button"
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
              aria-label="Next month"
            >
              <FiChevronRight size={18} />
            </button>

            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setCurrentDate(now);
                setSelectedDate(now);
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Today
            </button>

            <select
              value={viewType}
              onChange={(e) => setViewType(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="month">Month View</option>
              <option value="day">Day View</option>
            </select>
          </div>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
        <div className="grid grid-cols-7 mb-3 border-b border-slate-100">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider py-2"
            >
=======
    <div className="w-full h-full animate-fadeIn max-w-[1400px] mx-auto px-2 sm:px-4">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100/50">
              <FiCalendar size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent tracking-tight">
              Calendar
            </h1>
          </div>
          <p className="text-slate-500 text-sm font-medium">Coordinate events and track schedules.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <button
              className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center hover:bg-blue-50 hover:text-blue-600 transition-all active:scale-95 shadow-sm"
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            >
              <FiChevronLeft size={20} />
            </button>

            <h2 className="font-bold text-slate-800 text-base sm:text-lg min-w-[140px] text-center">
              {currentDate.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </h2>

            <button
              className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center hover:bg-blue-50 hover:text-blue-600 transition-all active:scale-95 shadow-sm"
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            >
              <FiChevronRight size={20} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentDate(new Date())}
              className="flex-1 sm:flex-none bg-blue-600 text-white px-4 py-2 font-bold rounded-xl text-sm shadow-md hover:shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all"
            >
              Today
            </button>
            <div className="relative flex-1 sm:flex-none">
              <FiLayers className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                value={viewType}
                onChange={(e) => setViewType(e.target.value)}
                className="w-full sm:w-auto rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none"
              >
                <option value="month">Month View</option>
                <option value="day">Day View</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* CALENDAR BODY */}
      <div className="glass-card rounded-2xl sm:rounded-[2rem] border border-slate-200/60 shadow-xl p-2 sm:p-4 md:p-8 animate-fadeInUp mb-10 overflow-hidden">
        {/* WEEKDAYS */}
        <div className="grid grid-cols-7 mb-2 sm:mb-4 border-b border-slate-50">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="text-center text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest py-2 sm:py-3">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              {day}
            </div>
          ))}
        </div>

<<<<<<< HEAD
        {viewType === "month" ? (
          <div className="grid grid-cols-7 gap-2 md:gap-3">
=======
        {/* MONTH GRID */}
        {viewType === "month" && (
          <div className="grid grid-cols-7 gap-1 sm:gap-2 md:gap-4">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            {monthDays.map((date, index) => {
              const dayEvents = events.filter((event) =>
                isSameDay(getEventDate(event), date)
              );
              const isCurrentMonth = date.getMonth() === month;
<<<<<<< HEAD
=======
              const dateIsToday = isToday(date);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              const dateIsSelected = isSameDay(date, selectedDate);

              return (
                <div
                  key={index}
                  onClick={() => setSelectedDate(date)}
<<<<<<< HEAD
                  className={`relative group h-[95px] md:h-[120px] rounded-xl border p-2 cursor-pointer overflow-hidden transition-all ${
                    !isCurrentMonth
                      ? "bg-slate-50 text-slate-300 border-slate-100"
                      : "bg-white text-slate-700 hover:shadow-md border-slate-200"
                  } ${dateIsSelected ? "ring-2 ring-blue-500 border-blue-300" : ""}`}
=======
                  className={`
                    relative group
                    h-[60px] sm:h-[100px] md:h-[130px]
                    rounded-lg sm:rounded-2xl border transition-all duration-300
                    p-1 sm:p-3 cursor-pointer overflow-hidden
                    ${!isCurrentMonth ? "bg-slate-50/50 text-slate-300 border-slate-50" : "bg-white text-slate-700 hover:shadow-lg hover:-translate-y-0.5 sm:hover:-translate-y-1"}
                    ${dateIsSelected ? "ring-2 ring-blue-500 border-blue-200 shadow-blue-100 shadow-md sm:shadow-lg" : "border-slate-100 sm:border-slate-50"}
                  `}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                >
                  <DayCell
                    date={date}
                    dayEvents={dayEvents}
<<<<<<< HEAD
                    isTodayProp={isToday(date)}
                    isCurrentMonth={isCurrentMonth}
                    isAdmin={isAdmin}
                  />
                  {isOverdueDay(date, dayEvents) && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-400 opacity-75" />
=======
                    isTodayProp={dateIsToday}
                    isCurrentMonth={isCurrentMonth}
                    isAdmin={true}
                  />

                  {isOverdueDay(date, dayEvents) && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 sm:h-1 bg-rose-400 opacity-70"></div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                  )}
                </div>
              );
            })}
          </div>
<<<<<<< HEAD
        ) : (
          <DayView selectedDate={selectedDate} events={events} isAdmin={isAdmin} />
=======
        )}

        {/* DAY VIEW */}
        {viewType === "day" && (
          <div className="p-0 sm:p-2 animate-fadeIn">
            <DayView selectedDate={selectedDate} events={events} isAdmin />
          </div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
        )}
      </div>
    </div>
  );
};

export default MonthView;
