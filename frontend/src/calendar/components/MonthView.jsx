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

const MonthView = () => {
  const [searchTerm,setSearchTerm] = useState("")
 
  const [events, setEvents] = useState([]);
    
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthDays = getMonthGrid(year, month);

  const [viewType,setViewType] = useState('month');

  // const filteredData = events.filter((item) => {
  //   const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase)

  //   return matchesSearch;
  // })

  const isOverdueDay = (date, dayEvents) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dayEvents.length > 0 && date < today;
};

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




  return (
  <div className="w-full max-w-7xl mx-auto px-3">
    {/* HEADER */}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
      <div className="flex items-center gap-3 justify-center">
        <button
          className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
          onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
        >
          ◀
        </button>

        <h1 className="font-semibold text-lg">
          {currentDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </h1>

        <button
          className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
          onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
        >
          ▶
        </button>
      </div>

      <div className="flex justify-center gap-2 flex-wrap ">
        {/* <input
          type="date"
          className="rounded-lg border px-3 py-1.5 text-sm"
        /> */}
        {/* <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search events"
          className="rounded-lg border px-3 py-1.5 text-sm"
        /> */}
        <button
          onClick={() => setCurrentDate(new Date())}
          className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm"
        >
          Today
        </button>
        <select
          value={viewType}
          onChange={(e) => setViewType(e.target.value)}
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          <option value="month">Month</option>
          <option value="day">Day</option>
        </select>
      </div>
    </div>

    {/* WEEKDAYS */}
    <div className="grid grid-cols-7 text-xs font-medium text-gray-500 mb-2">
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
        <div key={day} className="text-center">
          {day}
        </div>
      ))}
    </div>

    {/* MONTH GRID */}
    {viewType === "month" && (
      <div className="grid grid-cols-7">
        {monthDays.map((date, index) => {
          const dayEvents = events.filter((event) =>
            isSameDay(getEventDate(event), date)
          );
          const isCurrentMonth = date.getMonth() === month;

          return (
            <div
              key={index}
              onClick={() => setSelectedDate(date)}
              className={`
                relative
                h-[80px]
                w-[50px]
                rounded-lg
                md:w-[168px]
                md:h-[100px]
                border
                p-1.5
                cursor-pointer
                transition
                ${!isCurrentMonth ? "bg-gray-50 text-gray-400" : "bg-white"}
                ${isSameDay(date, selectedDate) ? "border-blue-500" : "border-gray-200"}
              `}
            >
              {/* DATE */}
              <div className="flex justify-end">
                <span
                  className={`
                    text-xs font-medium
                    w-6 h-6 flex items-center justify-center rounded-full
                    ${isToday(date) ? "bg-blue-600 text-white" : ""}
                  `}
                >
                  {date.getDate()}
                </span>
              </div>

              {/* EVENTS */}
              <div className="mt-1 space-y-1">
  {dayEvents.slice(0, 2).map((event, i) => (
    <div key={i} className="relative group">
      {/* EVENT CHIP */}
      <div
        className="
          text-[11px]
          capitalize
          truncate
          px-2 py-[2px]
          rounded-md
          bg-green-100 text-green-800
          cursor-pointer
        "
      >
        {event.user_name} : {event.title}
      </div>

      {/* HOVER PREVIEW */}
      <div
        className="
          absolute z-50 hidden group-hover:block
          left-0 top-full mt-1
          max-w-[220px]
          rounded-lg
          bg-gray-900 text-white
          text-xs
          px-2 py-1
          shadow-lg
          whitespace-normal
        "
      >
        <span className="font-medium">{event.user_name}</span>
        <span className="opacity-80"> : {event.title}</span>
      </div>
    </div>
  ))}

  {dayEvents.length > 2 && (
    <div className="text-[10px] text-gray-500">
      +{dayEvents.length - 2} more
    </div>
  )}
</div>


              {isOverdueDay(date, dayEvents) && (
                <span className="absolute inset-0 rounded-lg border-l-2 border-red-500 pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>
    )}

    {/* DAY VIEW */}
    {viewType === "day" && (
      <div className="mt-4">
        <DayView selectedDate={selectedDate} events={events} isAdmin />
      </div>
    )}
  </div>
);

};

export default MonthView;
