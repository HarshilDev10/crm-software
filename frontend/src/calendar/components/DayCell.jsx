import React, { useEffect, useState } from "react";
import api from "../../utils/RoutingApi";
import { useNavigate } from "react-router-dom";


const DayCell = ({ date, dayEvents }) => {
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/me", { withCredentials: true });
        setUser(res.data);
      } catch (err) {
        console.error("Not authenticated", err);
      }
    };

    fetchUser();
  }, []);

  const handleEventClick = async (event) =>{
    if(event.event_type === "task"){
      navigate(`/tasks/${event.id}`)
    }
    else if(event.event_type === "meeting") {
      navigate(`/meetings/${event.id}`)
    }
  }

  return (
    <div className="relative h-full overflow-hidden">

      {/* DATE NUMBER */}
      <div className="flex justify-end">
        <span className="text-xs font-medium text-gray-700">
          {date.getDate()}
        </span>
      </div>

      {/* EVENTS */}
      <div className="mt-1 space-y-1">
        {dayEvents.slice(0, 2).map((event) => (
          <div
          onClick={()=>handleEventClick(event)}
            key={event.id}
            title={event.title}
            className={`
              text-[11px]
              px-2 py-[2px]
              rounded-md
              truncate
              leading-tight
              ${
                event.event_type === "meeting"
                  ? "bg-blue-100 text-blue-700"
                  : event.event_type === "task"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }
            `}
          >
            {user?.role === "admin" && event.user_name
              ? `${event.user_name}: ${event.title}`
              : event.title}
          </div>
        ))}

        {/* + MORE */}
        {dayEvents.length > 2 && (
          <div className="text-[10px] text-gray-400">
            +{dayEvents.length - 2} more
          </div>
        )}
      </div>

      {/* EVENT COUNT (SUBTLE, iOS STYLE) */}
      {dayEvents.length > 0 && (
        <span className="absolute bottom-1 right-1 text-[9px] px-1.5 py-[1px] rounded-full bg-gray-100 text-gray-600">
          {dayEvents.length}
        </span>
      )}
    </div>
  );
};

export default DayCell;
