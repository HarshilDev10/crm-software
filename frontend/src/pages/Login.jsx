import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
import { FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";

const Login = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword,setShowPassword] = useState(false);
  

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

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
    if (me.data.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/user/profile");
    }

  } catch (err) {
    console.error(err);
    alert("Login failed!");
  }
};



  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <form
        className="w-full max-w-md bg-white shadow-lg rounded-xl p-6 space-y-6"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold text-center text-blue-600">Login</h2>

<div className="relative w-full">
  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />

  <input
    type="email"
    name="email"
    value={form.email}
    onChange={handleChange}
    placeholder="Enter your email"
    className="w-full pl-9 pr-4 py-2 text-sm text-gray-700 border-gray-300 bg-gray-100 rounded-md focus:outline-none"
  />
</div>


        <div className="relative w-full">
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label> */}
          <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></FiLock>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="w-full pl-9 text-gray-700 border-gray-300 bg-gray-100 rounded-md px-4 py-2 text-sm"
          />
          <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-1/2 -translate-y-1/2"
  >
    {showPassword ? <FiEyeOff className="text-gray-500" /> : <FiEye className="text-gray-500" />}
  </button>
        </div>

        <div className="flex justify-end text-xs text-gray-500">
          <p>Forgot Password ?</p>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700"
        >
          Login
        </button>

        <div className="text-gray-500 text-sm text-center">
        Didnt have an account ? <Link to={'/register'} className="italic">Register Now</Link>
      </div>
      </form>

      
    </div>
  );
};

export default Login;
