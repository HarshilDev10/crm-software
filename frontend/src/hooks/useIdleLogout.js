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
};

export default useIdleLogout;
