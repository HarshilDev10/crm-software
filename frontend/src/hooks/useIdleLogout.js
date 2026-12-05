import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import api from "../utils/RoutingApi";

const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
const HEARTBEAT_INTERVAL_MS = 4 * 60 * 1000; // Refresh sliding backend cookie every 4 mins while active
const STORAGE_ACTIVITY_KEY = "crm_last_activity";

function readSharedActivity(fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_ACTIVITY_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeSharedActivity(timestamp) {
  try {
    window.localStorage.setItem(STORAGE_ACTIVITY_KEY, String(timestamp));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

// Enforce a 10-minute inactivity logout for all authenticated roles (Admin, Employee, etc.)
const useIdleLogout = (isAuthenticated, onIdleLogout) => {
  const timerRef = useRef(null);
  const lastActivityRef = useRef(0);
  const lastHeartbeatRef = useRef(0);
  const expiredRef = useRef(false);
  const callbackRef = useRef(onIdleLogout);

  useEffect(() => {
    callbackRef.current = onIdleLogout;
  }, [onIdleLogout]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (timerRef.current) clearTimeout(timerRef.current);
      expiredRef.current = false;
      return;
    }

    const now = Date.now();
    lastActivityRef.current = now;
    lastHeartbeatRef.current = now;
    expiredRef.current = false;
    writeSharedActivity(now);

    const triggerIdleLogout = async (message = "Session expired after 10 minutes of inactivity") => {
      if (expiredRef.current) return;
      expiredRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      try {
        window.localStorage.removeItem(STORAGE_ACTIVITY_KEY);
      } catch {
        // Ignore storage error
      }
      toast.error(message);
      if (callbackRef.current) {
        await callbackRef.current();
      }
    };

    const scheduleCheck = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const elapsed = Date.now() - Math.max(lastActivityRef.current, readSharedActivity(lastActivityRef.current));
      const remaining = Math.max(0, INACTIVITY_TIMEOUT_MS - elapsed);

      timerRef.current = setTimeout(() => {
        const latest = Math.max(lastActivityRef.current, readSharedActivity(lastActivityRef.current));
        if (Date.now() - latest >= INACTIVITY_TIMEOUT_MS) {
          triggerIdleLogout();
        } else {
          scheduleCheck();
        }
      }, remaining);
    };

    const recordActivity = () => {
      if (expiredRef.current) return;
      const current = Date.now();
      lastActivityRef.current = current;
      writeSharedActivity(current);
      scheduleCheck();

      // Slide the backend 10-minute JWT cookie while the user is actively interacting
      if (current - lastHeartbeatRef.current >= HEARTBEAT_INTERVAL_MS) {
        lastHeartbeatRef.current = current;
        api.get("/auth/session").catch(() => {});
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const latest = Math.max(lastActivityRef.current, readSharedActivity(lastActivityRef.current));
        if (Date.now() - latest >= INACTIVITY_TIMEOUT_MS) {
          triggerIdleLogout();
        } else {
          recordActivity();
        }
      }
    };

    const handleStorageSync = (event) => {
      if (event.key === STORAGE_ACTIVITY_KEY && event.newValue === null) {
        triggerIdleLogout("Session expired due to inactivity");
      } else if (event.key === STORAGE_ACTIVITY_KEY && event.newValue) {
        lastActivityRef.current = Number(event.newValue) || Date.now();
        scheduleCheck();
      }
    };

    const handleServerSessionExpired = () => {
      triggerIdleLogout("Session expired after 10 minutes of inactivity");
    };

    const events = ["mousemove", "keydown", "mousedown", "click", "touchstart", "scroll"];
    scheduleCheck();

    events.forEach((eventName) => window.addEventListener(eventName, recordActivity));
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("storage", handleStorageSync);
    window.addEventListener("crm:session-expired", handleServerSessionExpired);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((eventName) => window.removeEventListener(eventName, recordActivity));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("storage", handleStorageSync);
      window.removeEventListener("crm:session-expired", handleServerSessionExpired);
    };
  }, [isAuthenticated]);
};

export default useIdleLogout;
