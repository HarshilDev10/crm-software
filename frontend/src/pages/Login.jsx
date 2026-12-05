import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
import { useAuth } from "../context/AuthContext";
import {
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiArrowRight,
  FiCheckCircle,
  FiKey,
} from "react-icons/fi";
import toast from "react-hot-toast";
import logo from "../assets/logo.png";

const Login = () => {
  const navigate = useNavigate();
  const { user, setUser, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // If the user is already authenticated, redirect straight to their dashboard
  if (user) {
    const target = user.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
    return <Navigate to={target} replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const fillDemoCredentials = () => {
    setForm({
      email: "harshil@gmail.com",
      password: "harshil@123",
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const cleanForm = {
      email: form.email ? form.email.trim().toLowerCase() : "",
      password: form.password ? form.password.trim() : "",
    };

    try {
      const loginRes = await api.post("/login", cleanForm);
      let loggedInUser = loginRes.data;

      if (!loggedInUser?.role) {
        loggedInUser = await refreshUser();
      } else {
        setUser(loggedInUser);
      }

      toast.success("Logged in successfully!");

      if (loggedInUser?.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/user/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed! Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-slate-100">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 bg-slate-900 text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-blue-600/20 blur-2xl" />
          <div className="relative z-10">
            <img src={logo} alt="CRM Logo" className="h-9 object-contain mb-8" />
            <h2 className="text-2xl font-bold tracking-tight leading-snug">
              Manage Leads, Tasks &amp; Teams in One Place
            </h2>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              Sign in to access your role-based CRM workspace, track daily progress, and collaborate seamlessly.
            </p>
          </div>

          <div className="relative z-10 space-y-2.5 text-xs text-slate-300 border-t border-slate-800 pt-5">
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
              <span>Lead pipeline &amp; follow-up tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
              <span>Projects, tasks &amp; calendar scheduling</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
              <span>Automated GPS attendance &amp; leaves</span>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Welcome Back</h1>
            <p className="text-sm text-slate-500 mt-1">Sign in to continue to your CRM dashboard</p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="harshil@gmail.com"
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!form.email) {
                      toast.error("Please enter your email first to reset password");
                      return;
                    }
                    navigate("/forgot-password", { state: { email: form.email } });
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="harshil@123"
                  className="w-full h-11 pl-10 pr-11 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>

            {/* Aligned Demo Credentials Card */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-blue-100">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-800 uppercase tracking-wider">
                  <FiKey size={12} /> Employee Demo Login
                </span>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between sm:justify-start gap-2 bg-white/80 px-2.5 py-1.5 rounded-lg border border-blue-100/80">
                  <span className="text-slate-500">Email:</span>
                  <span className="font-semibold text-slate-800 select-all">harshil@gmail.com</span>
                </div>
                <div className="flex items-center justify-between sm:justify-start gap-2 bg-white/80 px-2.5 py-1.5 rounded-lg border border-blue-100/80">
                  <span className="text-slate-500">Pass:</span>
                  <span className="font-semibold text-slate-800 select-all">harshil@123</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In <FiArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
