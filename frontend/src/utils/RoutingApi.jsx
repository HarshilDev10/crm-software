import axios from "axios";

const api = axios.create({
  baseURL: "https://crm-software-production.up.railway.app",
  withCredentials: true,
});


export default api;
