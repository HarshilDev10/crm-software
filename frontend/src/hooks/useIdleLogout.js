import { useEffect, useRef } from 'react';
import api from '../utils/RoutingApi';
import toast from 'react-hot-toast';

const useIdleLogout = (logoutCallback) => {
    const timerRef = useRef(null);
    const TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes

    const resetTimer = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(handleLogout, TIMEOUT_MS);
    };

    const handleLogout = async () => {
        try {
            await api.post('/logout'); // Call backend logout to clear cookie
            toast.error("Session expired due to inactivity");
            if (logoutCallback) logoutCallback();
        } catch (error) {
            console.error("Auto-logout failed:", error);
        }
    };

    useEffect(() => {
        // Events to track activity
        const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];

        // Reset timer on any activity
        const handleActivity = () => resetTimer();

        // Initial timer start
        resetTimer();

        // Add listeners
        events.forEach(event => {
            window.addEventListener(event, handleActivity);
        });

        // Cleanup
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
            events.forEach(event => {
                window.removeEventListener(event, handleActivity);
            });
        };
    }, [logoutCallback]);
};

export default useIdleLogout;
