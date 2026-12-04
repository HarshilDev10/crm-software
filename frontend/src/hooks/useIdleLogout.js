<<<<<<< HEAD
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

const INACTIVITY_TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes

// Automatically log out authenticated users after 20 minutes of no mouse/keyboard activity
const useIdleLogout = (isAuthenticated, onIdleLogout) => {
  const timerRef = useRef(null);
  const callbackRef = useRef(onIdleLogout);

  useEffect(() => {
    callbackRef.current = onIdleLogout;
  }, [onIdleLogout]);

  useEffect(() => {
    // Do not run the idle timer on public pages like Login or Register
    if (!isAuthenticated) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const startTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        toast.error("Session expired due to inactivity");
        if (callbackRef.current) {
          await callbackRef.current();
        }
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"];
    startTimer();

    events.forEach((eventName) => window.addEventListener(eventName, startTimer));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((eventName) => window.removeEventListener(eventName, startTimer));
    };
  }, [isAuthenticated]);
=======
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
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
};

export default useIdleLogout;
