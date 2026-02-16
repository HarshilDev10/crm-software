import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
  timeout: 10000, // 10 seconds timeout
});

export default api;

// https://crm-software-v5k9.onrender.com