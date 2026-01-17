import React, { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
import { FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import toast from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = useCallback(() => {
    let newErrors = {};

    // Email
    if (!form.email) {
      newErrors.email = "Email is required!";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    // Password
    if (!form.password) {
      newErrors.password = "Password is required!";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form.email, form.password]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({
      ...prev,
      [name]: ""
    }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // 1️⃣ Login request
      await api.post("/login", form, {
        withCredentials: true,
      });

      // 2️⃣ IMMEDIATELY verify cookie (Safari-safe)
      const me = await api.get("/me", {
        withCredentials: true,
      });

      // 3️⃣ Redirect AFTER cookie confirmed
      toast.success("Login successful!");
      if (me.data.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/profile");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Login failed! Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <form
        className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8 space-y-6 animate-fade-in-up"
        onSubmit={handleSubmit}
        aria-label="Login form"
      >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-sm text-gray-600">Sign in to your account</p>
        </div>

        <div className="space-y-5">
          {/* Email Input */}
          <div className="space-y-1">
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <div className="relative">
              <FiMail 
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" 
                aria-hidden="true"
              />
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className={`w-full pl-10 pr-4 py-3 text-sm text-gray-900 border rounded-lg transition-all duration-200
                  ${errors.email 
                    ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-200" 
                    : "border-gray-300 bg-gray-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:bg-white"
                  }`}
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={errors.email ? "email-error" : undefined}
                autoComplete="email"
              />
            </div>
            {errors.email && (
              <p id="email-error" className="text-xs text-red-600 mt-1 animate-fade-in" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <div className="relative">
              <FiLock 
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" 
                aria-hidden="true"
              />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`w-full pl-10 pr-12 py-3 text-sm text-gray-900 border rounded-lg transition-all duration-200
                  ${errors.password 
                    ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-200" 
                    : "border-gray-300 bg-gray-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:bg-white"
                  }`}
                aria-invalid={errors.password ? "true" : "false"}
                aria-describedby={errors.password ? "password-error" : undefined}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={0}
              >
                {showPassword ? (
                  <FiEyeOff className="text-lg" aria-hidden="true" />
                ) : (
                  <FiEye className="text-lg" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" className="text-xs text-red-600 mt-1 animate-fade-in" role="alert">
                {errors.password}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            className="text-xs text-gray-600 hover:text-blue-600 transition-colors focus:outline-none focus:underline"
            tabIndex={0}
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 
            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600
            transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          aria-busy={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Signing in...
            </span>
          ) : (
            "Sign In"
          )}
        </button>

        <div className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link 
            to="/register" 
            className="text-blue-600 font-medium hover:text-blue-700 focus:outline-none focus:underline transition-colors"
          >
            Register Now
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;
