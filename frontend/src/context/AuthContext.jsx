import { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/RoutingApi";

// Store logged-in user state in one place so every page and route guard shares it
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Check with the backend whether the browser still has a valid JWT cookie (without 401 console errors)
  const refreshUser = async () => {
    setLoading(true);
    setAuthError("");
    try {
      const response = await api.get("/auth/session");
      const currentUser = response.data?.authenticated ? response.data.user : null;
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if (error.response && (error.response.status === 401 || error.response.status === 404)) {
        setUser(null);
      } else {
        setAuthError("Unable to connect to the server. Please try again.");
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Clear the cookie on the backend and reset frontend auth state
  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout request failed:", error.message);
    } finally {
      setUser(null);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const value = {
    user,
    setUser,
    loading,
    authError,
    refreshUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook so any component can easily read user, role, and logout
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
