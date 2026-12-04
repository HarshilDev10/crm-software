import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import useIdleLogout from "./hooks/useIdleLogout";
import DashboardLayout from "./components/layout/DashboardLayout";

// Public Auth Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Logout from "./pages/Logout";

// Admin Pages
import AdminDashboard from "./components/admin/AdminDashboard";
import Users from "./pages/admin/Users";
import Leads from "./pages/admin/Leads";
import Tasks from "./pages/admin/Tasks";
import Projects from "./pages/admin/Projects";
import FollowUps from "./pages/admin/FollowUps";
import Meetings from "./pages/admin/Meetings";
import Attendance from "./pages/admin/Attendance";
import Departments from "./pages/admin/Departments";
import Designations from "./pages/admin/Designations";
import Report from "./pages/admin/Report";
import CallHistory from "./pages/admin/CallHistory";
import SmsHistory from "./pages/admin/SmsHistory";

// Employee Pages
import UserDashboard from "./components/user/UserDashboard";
import MyLeads from "./pages/user/MyLeads";
import MyTasks from "./pages/user/MyTasks";
import MyProjects from "./pages/user/MyProjects";
import MyFollowUps from "./pages/user/MyFollowUps";
import MyMeetings from "./pages/user/MyMeetings";
import MyAttendance from "./pages/user/MyAttendance";
import MyCallHistory from "./pages/user/MyCallHistory";
import MySmsLogs from "./pages/user/MySmsLogs";

// Shared Authenticated Pages
import Calendar from "./pages/Calendar";
import Profile from "./pages/shared/Profile";
import Settings from "./pages/shared/Settings";

// Helper wrapper so every protected page shares the unified DashboardLayout
const WithLayout = ({ children }) => <DashboardLayout>{children}</DashboardLayout>;

function AppRoutes() {
  const { user, logout } = useAuth();

  // Only track inactivity while a user is logged in
  useIdleLogout(Boolean(user), async () => {
    await logout();
    window.location.href = "/login";
  });

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin-Only Protected Routes */}
      <Route element={<ProtectedRoutes allowedRoles={["admin"]} />}>
        <Route path="/admin/dashboard" element={<WithLayout><AdminDashboard /></WithLayout>} />
        <Route path="/admin/leads" element={<WithLayout><Leads /></WithLayout>} />
        <Route path="/admin/tasks" element={<WithLayout><Tasks /></WithLayout>} />
        <Route path="/tasks/:id" element={<WithLayout><Tasks /></WithLayout>} />
        <Route path="/admin/meetings" element={<WithLayout><Meetings /></WithLayout>} />
        <Route path="/admin/projects" element={<WithLayout><Projects /></WithLayout>} />
        <Route path="/admin/followups" element={<WithLayout><FollowUps /></WithLayout>} />
        <Route path="/admin/calendar" element={<WithLayout><Calendar /></WithLayout>} />
        <Route path="/admin/attendance" element={<WithLayout><Attendance /></WithLayout>} />
        <Route path="/admin/report" element={<WithLayout><Report /></WithLayout>} />
        <Route path="/admin/callhistory" element={<WithLayout><CallHistory /></WithLayout>} />
        <Route path="/admin/smshistory" element={<WithLayout><SmsHistory /></WithLayout>} />
        <Route path="/admin/users" element={<WithLayout><Users /></WithLayout>} />
        <Route path="/admin/departments" element={<WithLayout><Departments /></WithLayout>} />
        <Route path="/admin/designations" element={<WithLayout><Designations /></WithLayout>} />
        <Route path="/admin/profile" element={<WithLayout><Profile /></WithLayout>} />
        <Route path="/admin/settings" element={<WithLayout><Settings /></WithLayout>} />
      </Route>

      {/* Employee-Only Protected Routes */}
      <Route element={<ProtectedRoutes allowedRoles={["user"]} />}>
        <Route path="/user/dashboard" element={<WithLayout><UserDashboard /></WithLayout>} />
        <Route path="/user/leads" element={<WithLayout><MyLeads /></WithLayout>} />
        <Route path="/user/tasks" element={<WithLayout><MyTasks /></WithLayout>} />
        <Route path="/user/meetings" element={<WithLayout><MyMeetings /></WithLayout>} />
        <Route path="/user/projects" element={<WithLayout><MyProjects /></WithLayout>} />
        <Route path="/user/followups" element={<WithLayout><MyFollowUps /></WithLayout>} />
        <Route path="/user/calendar" element={<WithLayout><Calendar /></WithLayout>} />
        <Route path="/user/attendance" element={<WithLayout><MyAttendance /></WithLayout>} />
        <Route path="/user/callhistory" element={<WithLayout><MyCallHistory /></WithLayout>} />
        <Route path="/user/smslogs" element={<WithLayout><MySmsLogs /></WithLayout>} />
        <Route path="/user/profile" element={<WithLayout><Profile /></WithLayout>} />
        <Route path="/user/settings" element={<WithLayout><Settings /></WithLayout>} />
      </Route>

      {/* Shared Logout Route */}
      <Route element={<ProtectedRoutes allowedRoles={["admin", "user"]} />}>
        <Route path="/logout" element={<Logout />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
