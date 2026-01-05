import React, { useEffect, useState } from "react";
import MonthView from "../calendar/components/MonthView";
import Register from "./Register";
import api from "../utils/RoutingApi";
import UserMonthView from "../calendar/components/UserMonthView";


const Calendar = () => {
const [user, setUser] = useState(null);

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
    <div>
      {user?.role === "admin" ? <MonthView /> : <UserMonthView />}
    </div>
  );
};

export default Calendar;
