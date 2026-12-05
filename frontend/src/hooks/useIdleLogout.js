import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

// Automatically log out authenticated users after 10 minutes of no user activity
const useIdleLogout = (isAuthenticated, onIdleLogout) => {
  const timerRef = useRef(null);
  const lastActivityRef = useRef(0);
  const expiredRef = useRef(false);
  const callbackRef = useRef(onIdleLogout);

  useEffect(() => {
    callbackRef.current = onIdleLogout;
  }, [onIdleLogout]);

  useEffect(() => {
    // Do not run the idle timer on public pages like Login or Register
    if (!isAuthenticated) {
      if (timerRef.current) clearTimeout(timerRef.current);
      expiredRef.current = false;
      return;
    }

    lastActivityRef.current = Date.now();
    expiredRef.current = false;

    const triggerIdleLogout = async () => {
      if (expiredRef.current) return;
      expiredRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      toast.error("Session expired after 10 minutes of inactivity");
      if (callbackRef.current) {
        await callbackRef.current();
      }
    };

    const resetTimer = () => {
      if (expiredRef.current) return;
      lastActivityRef.current = Date.now();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(triggerIdleLogout, INACTIVITY_TIMEOUT_MS);
    };

    // Check elapsed idle time when returning to a tab or waking the laptop from sleep
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (Date.now() - lastActivityRef.current >= INACTIVITY_TIMEOUT_MS) {
          triggerIdleLogout();
        } else {
          resetTimer();
        }
      }
    };

    const events = ["mousemove", "keydown", "mousedown", "click", "touchstart", "scroll"];
    resetTimer();

    events.forEach((eventName) => window.addEventListener(eventName, resetTimer));
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((eventName) => window.removeEventListener(eventName, resetTimer));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isAuthenticated]);
};

export default useIdleLogout;
