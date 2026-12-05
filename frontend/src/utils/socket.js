import { io } from "socket.io-client";
import { getBackendUrl } from "./RoutingApi";

const BACKEND_URL = getBackendUrl();
// Vercel Serverless Functions do not support persistent Socket.io WebSocket connections
const isServerlessHost = BACKEND_URL.includes(".vercel.app");

const socket = io(BACKEND_URL, {
  withCredentials: true,
  autoConnect: !isServerlessHost,
  reconnection: !isServerlessHost,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

export default socket;
