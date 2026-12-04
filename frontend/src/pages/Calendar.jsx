<<<<<<< HEAD
import MonthView from "../calendar/components/MonthView";
import { useAuth } from "../context/AuthContext";

// Render one unified calendar component tailored to Admin or Employee role
const Calendar = () => {
  const { user } = useAuth();
  return <MonthView isAdmin={user?.role === "admin"} />;
=======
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
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
};

export default Calendar;
