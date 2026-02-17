import { useEffect } from "react";
import socket from "../utils/socket";

/**
 * Custom hook for subscribing to Socket.IO events
 * @param {string} eventName - The socket event to listen for
 * @param {function} callback - Function to call when event is received
 */
const useSocket = (eventName, callback) => {
    useEffect(() => {
        // Subscribe to the event
        socket.on(eventName, callback);

        // Cleanup: unsubscribe when component unmounts
        return () => {
            socket.off(eventName, callback);
        };
    }, [eventName, callback]);
};

export default useSocket;
