import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import CreateEventModal from "./CreateEventModal";
import EventViewModal from "./EventViewModal";


const Calendar = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);



  const handleEventClick = (info) => {
  setSelectedEvent(info.event);
};

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      const res = await api.get("/user/calendar/events");

      const formattedEvents = res.data.map((item) => ({
        id: item.id,
        title: `⏰ ${item.title}`,
        start: item.start_datetime,
        end: item.end_datetime
      }));

      setEvents(formattedEvents);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load calendar");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // CLICK ON DATE
  const handleDateClick = (info) => {
    setSelectedDate(info.dateStr);
    setShowModal(true);
  };

  // DRAG & DROP EVENT
  const handleEventDrop = async (info) => {
    try {
      await api.put(`/user/calendar/events/${info.event.id}`, {
        start_datetime: info.event.start,
        end_datetime: info.event.end
      });
      toast.success("Event updated");
    } catch (err) {
      console.log(err);
      toast.error("Update failed");
      info.revert();
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl">
      <h2 className="text-xl font-semibold mb-4">My Calendar</h2>

      <FullCalendar
  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
  initialView="dayGridMonth"
  headerToolbar={{
    left: "prev,next today",
    center: "title",
    right: "dayGridMonth,timeGridWeek,timeGridDay"
  }}
  events={events}
  dateClick={handleDateClick}
  eventClick={handleEventClick}
  editable={true}
  eventDrop={handleEventDrop}
  height="80vh"
/>

      {showModal && (
        <CreateEventModal
          date={selectedDate}
          closeModal={() => setShowModal(false)}
          refreshEvents={fetchEvents}
        />
      )}
      {selectedEvent && (
  <EventViewModal
    event={selectedEvent}
    closeModal={() => setSelectedEvent(null)}
    refreshEvents={fetchEvents}
  />
)}

    </div>

    
  );
};

export default Calendar;
