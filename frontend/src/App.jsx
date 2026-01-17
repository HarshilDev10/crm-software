import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Toaster } from 'react-hot-toast';
import ProtectedRoutes from "./utils/ProtectedRoutes";
import AdminLayout from "./components/admin/AdminLayout";
import UserLayout from "./components/user/UserLayout";
import ErrorBoundary from "./components/common/ErrorBoundary";

// Lazy load auth pages (load immediately for better UX)
import Login from "./pages/Login";
import Register from "./pages/Register";

// Lazy load admin components
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard"));
const Leads = lazy(() => import("./pages/admin/Leads"));
const Departments = lazy(() => import("./pages/admin/Departments"));
const Designations = lazy(() => import("./pages/admin/Designations"));
const Users = lazy(() => import("./pages/admin/Users"));
const Tasks = lazy(() => import("./pages/admin/Tasks"));
const Report = lazy(() => import("./pages/admin/Report"));
const FollowUps = lazy(() => import("./pages/admin/FollowUps"));
const Projects = lazy(() => import("./pages/admin/Projects"));
const Meetings = lazy(() => import("./pages/admin/Meetings"));
const Calendar = lazy(() => import("./pages/Calendar"));

// Lazy load user components
const UserDashboard = lazy(() => import("./components/user/UserDashboard"));
const MyLeads = lazy(() => import("./pages/user/MyLeads"));
const MyProfile = lazy(() => import("./pages/user/MyProfile"));
const MyTasks = lazy(() => import("./pages/user/MyTasks"));
const MyFollowUps = lazy(() => import("./pages/user/MyFollowUps"));
const MyProjects = lazy(() => import("./pages/user/MyProjects"));
const MyMeetings = lazy(() => import("./pages/user/MyMeetings"));
const MyCallHistory = lazy(() => import("./pages/user/MyCallHistory"));
const MySmsLogs = lazy(() => import("./pages/user/MySmsLogs"));
const Logout = lazy(() => import("./pages/Logout"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <p className="text-gray-600 text-sm">Loading...</p>
    </div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#333',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoutes/>}>
            {/* Admin Dashboard Layout */}
            <Route
              path="/admin/dashboard"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <AdminDashboard />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/tasks"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Tasks />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/tasks/:id"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Tasks />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/report"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Report />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/followups"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <FollowUps />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/departments"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Departments />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/projects"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Projects />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/calendar"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Calendar />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/designations"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Designations />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/leads"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Leads />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Users />
                  </Suspense>
                </AdminLayout>
              }
            />

            <Route
              path="/admin/meetings"
              element={
                <AdminLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Meetings />
                  </Suspense>
                </AdminLayout>
              }
            />

            {/* User Routes */}
            <Route
              path="/user/dashboard"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <UserDashboard />
                  </Suspense>
                </UserLayout>
              }
            />
            <Route
              path="/user/leads"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyLeads />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/profile"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyProfile />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/tasks"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyTasks />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/projects"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyProjects />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/followups"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyFollowUps />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/meetings"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyMeetings />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/calendar"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Calendar />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/smslogs"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MySmsLogs />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/user/callhistory"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <MyCallHistory />
                  </Suspense>
                </UserLayout>
              }/> 

            <Route
              path="/logout"
              element={
                <UserLayout>
                  <Suspense fallback={<LoadingFallback />}>
                    <Logout />
                  </Suspense>
                </UserLayout>
              }/> 
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
