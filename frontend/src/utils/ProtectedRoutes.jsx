import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/common/LoadingSpinner";

// Protect routes by checking both login status and user role
const ProtectedRoutes = ({ allowedRoles }) => {
  const { user, loading, authError, refreshUser } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Checking authentication..." />
      </div>
    );
  }

  if (authError && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-2">Connection Issue</h2>
          <p className="text-sm text-slate-500 mb-6">{authError}</p>
          <button
            onClick={refreshUser}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users to their own dashboard if they try to access another role's route
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;
