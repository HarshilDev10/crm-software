<<<<<<< HEAD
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
=======
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from 'react-hot-toast'
import Register from "./pages/Register";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import AdminDashboard from "./components/admin/AdminDashboard";
import UserDashboard from "./components/user/UserDashboard";
import Leads from "./pages/admin/Leads";
import Departments from "./pages/admin/Departments";
import Designations from "./pages/admin/Designations";
import Users from "./pages/admin/Users";
import AdminLayout from "./components/admin/AdminLayout";
import Tasks from "./pages/admin/Tasks"
import UserLayout from "./components/user/UserLayout";
import MyLeads from "./pages/user/MyLeads";
import MyProfile from "./pages/user/MyProfile";
import MyTasks from "./pages/user/MyTasks";
import Report from "./pages/admin/Report";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import Logout from "./pages/Logout";
import FollowUps from "./pages/admin/FollowUps";
import MyFollowUps from "./pages/user/MyFollowUps";
import MyProjects from "./pages/user/MyProjects";
import Projects from "./pages/admin/Projects";
import Meetings from "./pages/admin/Meetings";
import CallHistory from "./pages/admin/CallHistory";
import SmsHistory from "./pages/admin/SmsHistory";
import MyMeetings from "./pages/user/MyMeetings";
import Calendar from "./pages/Calendar";
import MyCallHistory from "./pages/user/MyCallHistory";
import MySmsLogs from "./pages/user/MySmsLogs";
import Attendance from "./pages/admin/Attendance";
import MyAttendance from "./pages/user/MyAttendance";

import useIdleLogout from "./hooks/useIdleLogout";

function App() {
  // ✅ Auto-logout after 20 mins of inactivity
  useIdleLogout(() => {
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    window.location.href = "/login";
  });

  return (
<<<<<<< HEAD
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
=======
    <>
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoutes />}>
            {/* Admin Dashboard Layout */}
            <Route
              path="/admin/dashboard"
              element={
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/tasks"
              element={
                <AdminLayout>
                  <Tasks />
                </AdminLayout>
              }
            />

            <Route
              path="/tasks/:id"
              element={
                <AdminLayout>
                  <Tasks />
                </AdminLayout>
              }
            />


            <Route
              path="/admin/report"
              element={
                <AdminLayout>
                  <Report />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/followups"
              element={
                <AdminLayout>
                  <FollowUps />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/departments"
              element={
                <AdminLayout>
                  <Departments />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/projects"
              element={
                <AdminLayout>
                  <Projects />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/calendar"
              element={
                <AdminLayout>
                  <Calendar />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/designations"
              element={
                <AdminLayout>
                  <Designations />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/leads"
              element={
                <AdminLayout>
                  <Leads />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminLayout>
                  <Users />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/meetings"
              element={
                <AdminLayout>
                  <Meetings />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/callhistory"
              element={
                <AdminLayout>
                  <CallHistory />
                </AdminLayout>
              }
            />


            <Route
              path="/admin/attendance"
              element={
                <AdminLayout>
                  <Attendance />
                </AdminLayout>
              }
            />

            <Route
              path="/admin/smshistory"
              element={
                <AdminLayout>
                  <SmsHistory />
                </AdminLayout>
              }
            />


            {/* User */}
            <Route
              path="/user/dashboard"
              element={
                <UserLayout>
                  <UserDashboard />
                </UserLayout>
              }
            />
            <Route
              path="/user/leads"
              element={
                <UserLayout>
                  <MyLeads />
                </UserLayout>
              } />

            <Route
              path="/user/profile"
              element={
                <UserLayout>
                  <MyProfile />
                </UserLayout>
              } />

            <Route
              path="/user/tasks"
              element={
                <UserLayout>
                  <MyTasks />
                </UserLayout>
              } />

            <Route
              path="/user/projects"
              element={
                <UserLayout>
                  <MyProjects />
                </UserLayout>
              } />

            <Route
              path="/user/followups"
              element={
                <UserLayout>
                  <MyFollowUps />
                </UserLayout>
              } />

            <Route
              path="/user/meetings"
              element={
                <UserLayout>
                  <MyMeetings />
                </UserLayout>
              } />

            <Route
              path="/user/calendar"
              element={
                <UserLayout>
                  <Calendar />
                </UserLayout>
              } />

            <Route
              path="/user/smslogs"
              element={
                <UserLayout>
                  <MySmsLogs />
                </UserLayout>
              } />

            <Route
              path="/user/callhistory"
              element={
                <UserLayout>
                  <MyCallHistory />
                </UserLayout>
              } />

            <Route
              path="/user/attendance"
              element={
                <UserLayout>
                  <MyAttendance />
                </UserLayout>
              } />


            <Route
              path="/logout"
              element={
                <UserLayout>
                  <Logout />
                </UserLayout>
              } />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  );
}

export default App;
