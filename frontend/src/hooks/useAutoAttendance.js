import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import api from "../utils/RoutingApi";

const RECHECK_COOLDOWN_MS = 60 * 1000; // Wait at least 1 minute between tab-focus re-checks

// Automatically check in an employee when they open the app or log in within the office GPS radius
const useAutoAttendance = (user) => {
  const isCheckingRef = useRef(false);
  const lastAttemptRef = useRef(0);

  useEffect(() => {
    // Only employees (role === "user") participate in attendance check-in
    if (!user || user.role !== "user") {
      return;
    }

    const attemptAutoCheckIn = async (force = false) => {
      const now = Date.now();
      if (isCheckingRef.current) return;
      if (!force && now - lastAttemptRef.current < RECHECK_COOLDOWN_MS) return;
      if (typeof navigator === "undefined" || !navigator.geolocation) return;

      isCheckingRef.current = true;
      lastAttemptRef.current = now;

      try {
        const statusRes = await api.get("/attendance/status");
        // Skip geolocation lookup if the employee is already checked in today
        if (statusRes.data?.check_in) {
          isCheckingRef.current = false;
          return;
        }

        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              const { latitude, longitude } = position.coords;
              const res = await api.post("/attendance/check-in", {
                latitude,
                longitude,
                auto: true,
              });
              if (res.data?.success) {
                toast.success(res.data.message || "Attendance marked automatically!");
              }
            } catch {
              // Fail silently during automatic background check-in if outside office radius
            } finally {
              isCheckingRef.current = false;
            }
          },
          () => {
            isCheckingRef.current = false;
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      } catch {
        isCheckingRef.current = false;
      }
    };

    // Trigger immediately on login or when opening the software with an active session
    attemptAutoCheckIn(true);

    // Also re-check when the laptop wakes from sleep or the tab becomes visible on a new day
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        attemptAutoCheckIn(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, [user]);
};

export default useAutoAttendance;

