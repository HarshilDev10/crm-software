import axios from "axios";

const DEFAULT_LOCAL_BACKEND = "http://localhost:5000";
const DEFAULT_PROD_BACKEND = "https://scriptindiacrmbackend.vercel.app";

// Normalize VITE_BACKEND_URL (strip whitespace and trailing slashes) so routes never form //path
export const getBackendUrl = () => {
  const configured = import.meta.env.VITE_BACKEND_URL;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location.hostname !== "localhost") {
    return DEFAULT_PROD_BACKEND;
  }
  return DEFAULT_LOCAL_BACKEND;
};

const api = axios.create({
  baseURL: getBackendUrl(),
  withCredentials: true,
  timeout: 60000,
});

export default api;
