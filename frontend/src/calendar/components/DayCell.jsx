import React, { useEffect, useState } from "react";
import api from "../../utils/RoutingApi";

const DayCell = ({ date, dayEvents }) => {
  const [user,setUser] = useState(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/me", {
          withCredentials: true,
        });
        setUser(res.data);
      } catch (err) {
        console.error("Not authenticated", err);
      } 
    };

    fetchUser();
  }, []);

  return (
    <div className="relative min-h-[110px] border-gray-200 border shadow-sm rounded-2xl p-2 hover:bg-gray-50 overflow-hidden">
      
      {/* DATE NUMBER */}
      <div className="text-xs font-semibold text-right mb-1">
        {date.getDate()}
      </div>

      {/* EVENT TITLE PREVIEW */}
      <div className="space-y-1">
        {dayEvents.slice(0, 2).map((event) => (
          <div
            key={event.id}
            className={`
              text-[11px] px-1 py-0.5 rounded
              truncate
              ${
                event.event_type === "meeting"
                  ? "bg-blue-100 text-blue-700"
                  : event.event_type === "task"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }
            `}
            title={event.title} // full title on hover
          >
          <span className="hover:cursor-pointer">{user?.role === 'admin' ?  `${event.user_name} : ${event.title}` : `${event.title}` }</span>
          </div>
        ))}

        {/* + MORE INDICATOR */}
        {dayEvents.length > 2 && (
          <div className="text-[10px] text-gray-500">
            +{dayEvents.length - 2} more
          </div>
        )}
      </div>

      {/* EVENT COUNT BADGE (OPTIONAL, KEEP OR REMOVE) */}
      {dayEvents.length > 0 && (
        <span className="absolute bottom-2 right-2 text-[10px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
          {dayEvents.length}
        </span>
      )}
    </div>
  );
};

export default DayCell;
