<<<<<<< HEAD
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
import { useAuth } from "../context/AuthContext";
=======
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
import { FiEye, FiEyeOff, FiLock, FiMail, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();
<<<<<<< HEAD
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

=======
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

<<<<<<< HEAD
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
=======
    try {
      await api.post("/login", form, {
        withCredentials: true,
      });

      const me = await api.get("/me", {
        withCredentials: true,
      });

      if (me.data.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/dashboard");
      }

    } catch (err) {
      console.error(err);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      setError(err.response?.data?.message || "Login failed! Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
<<<<<<< HEAD
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Welcome Back</h1>
          <p className="text-sm text-slate-500">Sign in to your CRM account</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
=======

      {/* Login Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-slate-100">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back</h1>
          <p className="text-slate-500">Sign in to your account</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        )}

<<<<<<< HEAD
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
=======
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email Field */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@company.com"
<<<<<<< HEAD
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
=======
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                required
              />
            </div>
          </div>

<<<<<<< HEAD
          <div className="space-y-1.5">
=======
          {/* Password Field */}
          <div className="space-y-2">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-700">Password</label>
              <button
                type="button"
                onClick={() => {
                  if (!form.email) {
                    toast.error("Please enter your email first to reset password");
                    return;
                  }
                  navigate("/forgot-password", { state: { email: form.email } });
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
<<<<<<< HEAD
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
=======
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
<<<<<<< HEAD
                className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
=======
                className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
<<<<<<< HEAD
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
=======
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

<<<<<<< HEAD
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
=======
          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            ) : (
              <>
                Sign In <FiArrowRight />
              </>
            )}
          </button>
        </form>

<<<<<<< HEAD
        <div className="mt-6 text-center">
          <p className="text-slate-600 text-sm">
            Don't have an account?{" "}
=======
        {/* Register Link */}
        <div className="mt-6 text-center">
          <p className="text-slate-600 text-sm">
            Don't have an account?{' '}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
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
