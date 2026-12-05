import MonthView from "../calendar/components/MonthView";
import { useAuth } from "../context/AuthContext";

// Render one unified calendar component tailored to Admin or Employee role
const Calendar = () => {
  const { user } = useAuth();
  return <MonthView isAdmin={user?.role === "admin"} />;
};

export default Calendar;
