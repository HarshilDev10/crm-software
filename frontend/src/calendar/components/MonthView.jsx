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
          <input type="date" className="date-icon-only "></input>
          <input type="search" value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} className="border-gray-400 rounded-lg border py-1 px-2" placeholder="Search"></input>

          <button
            className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>

          <select className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg" value={viewType} onChange={(e)=>setViewType(e.target.value)}>
            <option value='month'>Month</option>
            <option value='day' >Day</option>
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
      {viewType === 'month' && (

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
            ${!isCurrentMonth ? "bg-gray-100 text-gray-400" : ""}
            ${isToday(date) ? "ring-1 ring-blue-600 border-l-2 border-blue-600" : ""}
            ${isSameDay(date, selectedDate) ? " bg-gray-100 border-l-2 border-gray-600" : ""}
            rounded-lg
            `}
>
  <DayCell date={date} dayEvents={dayEvents} />

  {isOverdueDay(date, dayEvents) && (
    <span className="absolute inset-0 border-l-2 border-red-500  rounded-lg pointer-events-none"></span>
  )}
</div>
          );
        })}
      </div>
  )}

  {viewType === "day" && (
  <div className="bg-white rounded-lg p-4">
    <h2 className="font-semibold mb-3">
      {selectedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })}
    </h2>

    {events
      .filter((event) =>
        isSameDay(getEventDate(event), selectedDate)
      )
      .map((event) => (
        <div key={event.id} className="text-sm p-2 bg-blue-50 rounded mb-2">
          {event.title}
        </div>
      ))}
  </div>
)}

    </div>
  );
};

export default MonthView;
