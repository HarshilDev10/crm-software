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
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading CRM...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 text-center px-4">
        <div className="p-4 bg-red-50 text-red-500 rounded-full">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-slate-800">Connection Failed</h3>
        <p className="text-slate-500 max-w-md">{error}</p>
        <button
          onClick={checkAuth}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoutes;
