import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import api from "../utils/RoutingApi";

const Logout = () => {
  useEffect(() => {
    api.post("/logout", {}, {
      withCredentials: true
    });
  }, []);

  return <Navigate to="/login" replace />;
};

export default Logout;
