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

// Broadcast session expiry when any protected endpoint returns 401 after idle timeout
const PUBLIC_AUTH_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/verify-otp",
  "/reset-password",
  "/auth/session",
  "/logout",
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const reqUrl = String(error.config?.url || "");
    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) => reqUrl.includes(path));

    if (status === 401 && !isPublicAuthRequest && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("crm:session-expired"));
    }

    return Promise.reject(error);
  }
);

export default api;
