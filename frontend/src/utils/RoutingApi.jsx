import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
  timeout: 60000, // 60 seconds timeout (needed for file uploads via Cloudinary)
});

export default api;

// https://crm-software-v5k9.onrender.com