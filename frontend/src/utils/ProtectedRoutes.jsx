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
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoutes;
