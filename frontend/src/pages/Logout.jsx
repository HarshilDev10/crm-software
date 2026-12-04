import { useEffect } from "react";
import { Navigate } from "react-router-dom";
<<<<<<< HEAD
import { useAuth } from "../context/AuthContext";

// Clear session via AuthContext and redirect to login
const Logout = () => {
  const { logout } = useAuth();

  useEffect(() => {
    logout();
  }, [logout]);
=======
import api from "../utils/RoutingApi";

const Logout = () => {
  useEffect(() => {
    api.post("/logout", {}, {
      withCredentials: true
    });
  }, []);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

  return <Navigate to="/login" replace />;
};

export default Logout;
