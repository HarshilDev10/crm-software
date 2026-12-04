<<<<<<< HEAD
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/common/LoadingSpinner";

// Protect routes by checking both login status and user role
const ProtectedRoutes = ({ allowedRoles }) => {
  const { user, loading, authError, refreshUser } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Checking authentication..." />
=======
import { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import api from "../utils/RoutingApi"; // adjust path if needed

const ProtectedRoutes = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkAuth = () => {
    setLoading(true);
    setError(null);
    api
      .get("/me")
      .then(res => setUser(res.data))
      .catch(err => {
        console.error("Auth check failed:", err);
        // Only set error if it's not a 401 (unauthorized)
        // 401 means not logged in, so we just redirect
        if (err.response && err.response.status === 401) {
          setUser(null);
        } else {
          // Network error or timeout or 500
          setError("Failed to connect to server. Please try again.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-5xl">
        Checking authentication…
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      </div>
    );
  }

<<<<<<< HEAD
  if (authError && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-2">Connection Issue</h2>
          <p className="text-sm text-slate-500 mb-6">{authError}</p>
          <button
            onClick={refreshUser}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users to their own dashboard if they try to access another role's route
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
=======
  return user ? <Outlet /> : <Navigate to="/login" replace />;
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
};

export default ProtectedRoutes;
