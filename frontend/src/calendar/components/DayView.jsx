import React from "react";
import { isSameDay, getEventDate } from "../../utils/dateUtils";

const DayView = ({ selectedDate, events, isAdmin = false }) => {
  const dayEvents = events.filter(event =>
    isSameDay(getEventDate(event), selectedDate)
  );

  return (
    <div className="mt-4">

      {/* DATE HEADER */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md px-4 py-3 rounded-xl border mb-4">
        <h2 className="font-semibold text-lg">
          {selectedDate.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h2>
      </div>

      {/* EMPTY STATE */}
      {dayEvents.length === 0 && (
        <div className="text-sm text-gray-500 text-center py-10">
          No events scheduled
        </div>
      )}

      {/* EVENTS */}
      <div className="space-y-3 px-1 sm:px-2">
        {dayEvents.map(event => (
          <div
            key={event.id}
            className="flex gap-3 p-3 rounded-xl border bg-white active:scale-[0.98] transition"
          >
            {/* TIME */}
            <div className="w-12 text-xs text-gray-500 text-right pt-1">
              {event.start_time
                ? new Date(event.start_time).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "--"}
            </div>

            {/* CONTENT */}
            <div className="flex-1">
              <div
                className={`
                  text-sm font-medium
                  ${
                    event.event_type === "meeting"
                      ? "text-blue-700"
                      : event.event_type === "task"
                      ? "text-green-700"
                      : "text-red-700"
                  }
                `}
              >
                {isAdmin && event.user_name
                  ? `${event.user_name} · ${event.title}`
                  : event.title}
              </div>

              <div className="mt-1 text-xs text-gray-500 capitalize">
                {event.event_type}
              </div>
            </div>

            {/* COLOR STRIP (iOS STYLE) */}
            <div
              className={`
                w-1 rounded-full
                ${
                  event.event_type === "meeting"
                    ? "bg-blue-500"
                    : event.event_type === "task"
                    ? "bg-green-500"
                    : "bg-red-500"
                }
              `}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DayView;
