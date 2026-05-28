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
    window.location.href = "/login";
  });

  return (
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
  );
}

export default App;
