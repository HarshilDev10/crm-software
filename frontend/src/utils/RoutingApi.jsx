import axios from "axios";

// Normalize VITE_BACKEND_URL (strip whitespace and trailing slashes) so routes never form //path
export const getBackendUrl = () => {
  const configured = import.meta.env.VITE_BACKEND_URL;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, "");
  }
  return "http://localhost:5000";
};

const api = axios.create({
  baseURL: getBackendUrl(),
  withCredentials: true,
  timeout: 60000,
});

export default api;
