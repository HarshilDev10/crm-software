import React, { useEffect, useState } from "react";
import DayCell from "./DayCell";
import {
  getMonthGrid,
  isToday,
  isSameDay,
  getEventDate,
} from "../../utils/dateUtils";
import api from "../../utils/RoutingApi";

const UserMonthView = () => {
  

  

  const [events, setEvents] = useState([]);
    
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthDays = getMonthGrid(year, month);

  

  const isOverdueDay = (date, dayEvents) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dayEvents.length > 0 && date < today;
};

const fetchEvents = async () => {
  try {
    const response = await api.get("/user/calendar/events");
    console.log("Calendar events:", response.data);
    setEvents(response.data);
  } catch (err) {
    console.error(err);
  }
};


    useEffect(() => {
  fetchEvents();
}, []);




  return (
    <div className="w-full">

      {/* HEADER */}
      <div className="w-full flex justify-between mb-6">
        <div className="flex gap-3 items-center">
          <button
            className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700"
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
          >
            ◀
          </button>

          <h1 className="font-semibold">
            {currentDate.toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </h1>

          <button
            className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700"
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
          >
            ▶
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>

          <select className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg">
            <option>Month</option>
            <option>Day</option>
          </select>
        </div>
      </div>

      {/* WEEKDAYS */}
      <div className="grid grid-cols-7 text-sm font-medium text-gray-600 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-center py-2">
            {day}
          </div>
        ))}
      </div>

      {/* MONTH GRID */}
      <div className="grid grid-cols-7 gap-2">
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
    ${!isCurrentMonth ? "bg-gray-100 text-gray-400 hover:cursor-pointer" : ""}
    ${isToday(date) ? "ring-1 ring-blue-600 border-l-2 border-blue-600 hover:cursor-pointer" : ""}
    ${isSameDay(date, selectedDate) ? "border-l-2 border-gray-600 hover:cursor-pointer" : ""}
    rounded-lg
  `}
>
  <DayCell date={date} dayEvents={dayEvents} />

  {isOverdueDay(date, dayEvents) && (
    <span className="absolute inset-0 border-l-2 border-red-500 rounded-lg pointer-events-none"></span>
  )}
</div>
          );
        })}
      </div>
    </div>
  );
};

export default UserMonthView;
