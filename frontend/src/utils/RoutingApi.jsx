import axios from "axios";

const api = axios.create({
  // baseURL: "https://crm-software-v5k9.onrender.com",
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
});

export default api;

// https://crm-software-v5k9.onrender.com