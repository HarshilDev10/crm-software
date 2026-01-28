import axios from "axios";

const api = axios.create({
  // baseURL: "https://crm-software-v5k9.onrender.com",
  baseURL: "http://localhost:5000",
  withCredentials: true,
});

export default api;

// https://crm-software-v5k9.onrender.com