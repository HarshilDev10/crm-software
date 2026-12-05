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
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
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

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthDays = getMonthGrid(year, month);

  const isOverdueDay = (date, dayEvents) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dayEvents.length > 0 && date < today;
  };

  if (isMobile) {
    return (
      <MobileCalendar
        currentMonth={currentDate}
        days={monthDays}
        selectedDate={selectedDate}
        onDateClick={setSelectedDate}
        onMonthChange={(offset) => {
          const next = new Date(currentDate);
          next.setMonth(currentDate.getMonth() + offset);
          setCurrentDate(next);
        }}
        events={events}
        isAdmin={isAdmin}
      />
    );
  }

  return (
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
              {day}
            </div>
          ))}
        </div>

        {viewType === "month" ? (
          <div className="grid grid-cols-7 gap-2 md:gap-3">
            {monthDays.map((date, index) => {
              const dayEvents = events.filter((event) =>
                isSameDay(getEventDate(event), date)
              );
              const isCurrentMonth = date.getMonth() === month;
              const dateIsSelected = isSameDay(date, selectedDate);

              return (
                <div
                  key={index}
                  onClick={() => setSelectedDate(date)}
                  className={`relative group h-[95px] md:h-[120px] rounded-xl border p-2 cursor-pointer overflow-hidden transition-all ${
                    !isCurrentMonth
                      ? "bg-slate-50 text-slate-300 border-slate-100"
                      : "bg-white text-slate-700 hover:shadow-md border-slate-200"
                  } ${dateIsSelected ? "ring-2 ring-blue-500 border-blue-300" : ""}`}
                >
                  <DayCell
                    date={date}
                    dayEvents={dayEvents}
                    isTodayProp={isToday(date)}
                    isCurrentMonth={isCurrentMonth}
                    isAdmin={isAdmin}
                  />
                  {isOverdueDay(date, dayEvents) && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-400 opacity-75" />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <DayView selectedDate={selectedDate} events={events} isAdmin={isAdmin} />
        )}
      </div>
    </div>
  );
};

export default MonthView;
