import axios from "axios";

<<<<<<< HEAD
const getBaseURL = () => {
  if (import.meta.env.VITE_BACKEND_URL) {
    return import.meta.env.VITE_BACKEND_URL;
  }
  return "http://localhost:5000";
};

const api = axios.create({
  baseURL: getBaseURL(),
=======
const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  withCredentials: true,
  timeout: 60000,
});

<<<<<<< HEAD
export default api;
=======
export default api;

// https://crm-software-v5k9.onrender.com
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
