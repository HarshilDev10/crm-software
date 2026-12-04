<<<<<<< HEAD
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
=======
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiUsers,
  FiLock,
  FiArrowRight,
} from "react-icons/fi";
<<<<<<< HEAD
import api from "../utils/RoutingApi";
=======
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const Register = () => {
  const navigate = useNavigate();

<<<<<<< HEAD
  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    designation: "",
    gender: "",
    password: "",
    image: null,
  });

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (name, value) => {
    if (name === "name") {
      if (!value.trim()) return "Name is required";
      if (!/^[A-Za-z\s]+$/.test(value)) return "Only letters allowed";
      if (value.length > 50) return "Name cannot exceed 50 characters";
    }
    if (name === "email") {
      if (!value.trim()) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
    }
    if (name === "department" && !value) return "Department is required";
    if (name === "designation" && !value) return "Designation is required";
    if (name === "gender" && !value) return "Please select gender";
    if (name === "password") {
      if (!value.trim()) return "Password is required";
      if (value.length < 8) return "Minimum 8 characters required";
      if (!/[A-Z]/.test(value)) return "At least 1 uppercase letter required";
      if (!/[0-9]/.test(value)) return "At least 1 number required";
      if (!/[!@#$%^&*]/.test(value)) return "At least 1 symbol required (!@#$...)";
=======
  //Form State
const [form, setForm] = useState({
  name: "",
  email: "",
  department: "",
  designation: "",
  gender: "",
  password: "",
  image: null, // 
});


  // Dropdown Data
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);

  //UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //Field Errors
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Password Strength
  const [passwordStrength, setPasswordStrength] = useState("");

  // Single Field Validation
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required";
        if (!/^[A-Za-z\s]+$/.test(value))
          return "Only letters allowed (no numbers/symbols)";
        if (value.length > 50) return "Name cannot exceed 50 characters";
        break;

      case "email":
        if (!value.trim()) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Enter a valid email address";
        break;

      case "department":
        if (!value) return "Department is required";
        break;

      case "designation":
        if (!value) return "Designation is required";
        break;

      case "gender":
        if (!value) return "Please select gender";
        break;

      case "password":
        if (!value.trim()) return "Password is required";
        if (value.length < 8) return "Minimum 8 characters required";
        if (!/[A-Z]/.test(value))
          return "At least 1 uppercase letter required";
        if (!/[0-9]/.test(value)) return "At least 1 number required";
        if (!/[!@#$%^&*]/.test(value))
          return "At least 1 symbol required (!@#$...)";
        break;

      default:
        return "";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    }
    return "";
  };

<<<<<<< HEAD
  const validateForm = () => {
    const errors = {};
    ["name", "email", "department", "designation", "gender", "password"].forEach((field) => {
      const msg = validateField(field, form[field]);
      if (msg) errors[field] = msg;
    });
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm((prev) => ({ ...prev, image: files?.[0] || null }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "department" ? { designation: "" } : {}),
    }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      department: true,
      designation: true,
      gender: true,
      password: true,
    });
=======
  // Full Form Validation (on Submit)
  const validateForm = () => {
    let errors = {};

    Object.keys(form).forEach((field) => {
      const msg = validateField(field, form[field]);
      if (msg) errors[field] = msg;
    });

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // Handle Input Change
const handleChange = (e) => {
  const { name, value, files } = e.target;

  // ✅ If file input
  if (name === "image") {
    setForm({ ...form, image: files[0] });
    return;
  }

  setForm({ ...form, [name]: value });

  setFieldErrors((prev) => ({ ...prev, [name]: "" }));
};


  // ✅ Handle Blur (Only One Field Validation)
  const handleBlur = (e) => {
    const { name, value } = e.target;

    setTouched((prev) => ({ ...prev, [name]: true }));

    const msg = validateField(name, value);

    setFieldErrors((prev) => ({ ...prev, [name]: msg }));
  };

  // ✅ Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields touched
    let allTouched = {};
    Object.keys(form).forEach((f) => (allTouched[f] = true));
    setTouched(allTouched);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
<<<<<<< HEAD
      formData.append("name", form.name.trim());
      formData.append("email", form.email.trim().toLowerCase());
      formData.append("password", form.password.trim());
      formData.append("department", form.department);
      formData.append("designation", form.designation);
      formData.append("gender", form.gender);
      if (form.image) {
        formData.append("image", form.image);
      }

      await api.post("/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Registered successfully! Please sign in.");
      navigate("/login");
    } catch (err) {
      const serverMsg = err.response?.data?.error || err.response?.data?.message || "";
      if (serverMsg.toLowerCase().includes("already") || serverMsg.toLowerCase().includes("exists")) {
        setFieldErrors((prev) => ({ ...prev, email: "Email already registered" }));
      } else {
        setError(serverMsg || "Failed to register. Please try again.");
=======

formData.append("name", form.name.trim());
formData.append("email", form.email.trim());
formData.append("password", form.password);
formData.append("department", form.department);
formData.append("designation", form.designation);
formData.append("gender", form.gender);

// ✅ Image file
formData.append("image", form.image);

await api.post("/register", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },

      });

      alert("Registered Successfully! Please Login.");
      navigate("/login");
    } catch (err) {
      if (err.response?.data?.message?.toLowerCase().includes("exists")) {
        setFieldErrors((prev) => ({
          ...prev,
          email: "Email already exists",
        }));
      } else {
        setError("Failed to register. Try again!");
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      }
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  useEffect(() => {
    api
      .get("/departments")
      .then((res) => setDepartments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setDepartments([]));
  }, []);

=======
  // ✅ Fetch Departments
  useEffect(() => {
    api.get("/departments").then((res) => setDepartments(res.data));
  }, []);

  // ✅ Fetch Designations based on Department
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  useEffect(() => {
    if (!form.department) {
      setDesignations([]);
      return;
    }

    api
      .get(`/designations/${form.department}`)
<<<<<<< HEAD
      .then((res) => setDesignations(Array.isArray(res.data) ? res.data : []))
      .catch(() => setDesignations([]));
  }, [form.department]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-100">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1">Create Account</h1>
          <p className="text-sm text-slate-500">Enter your details to register as an employee</p>
        </div>

        {error && (
          <div className="mb-5 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
=======
      .then((res) => setDesignations(res.data));
  }, [form.department]);

  // ✅ Button Disable Logic
  const isFormValid =
    Object.values(form).every((v) => v !== "") &&
    Object.values(fieldErrors).every((e) => e === "");

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Create Account
          </h1>
          <p className="text-slate-500">Enter your details to register</p>
        </div>

        {/* Global Error */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            {error}
          </div>
        )}

<<<<<<< HEAD
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Profile Image (Optional)</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
              {form.image && (
                <p className="text-xs text-emerald-600 font-medium">Selected: {form.image.name}</p>
              )}
            </div>

            <Field
              label="Full Name"
              icon={FiUser}
=======
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Image Upload */}
<div className="space-y-2">
  <label className="text-sm font-semibold text-slate-700">
    Profile Image
  </label>

  <input
    type="file"
    name="image"
    accept="image/*"
    onChange={handleChange}
    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg"
  />

  {form.image && (
    <p className="text-xs text-green-600 font-semibold">
      Selected: {form.image.name}
    </p>
  )}
</div>

            {/* Name */}
            <Field
              label="Full Name"
              icon={<FiUser size={18} />}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              name="name"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.name}
              error={fieldErrors.name}
              placeholder="John Doe"
            />

<<<<<<< HEAD
            <Field
              label="Email Address"
              icon={FiMail}
              name="email"
              type="email"
=======
            {/* Email */}
            <Field
              label="Email Address"
              icon={<FiMail size={18} />}
              name="email"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.email}
              error={fieldErrors.email}
<<<<<<< HEAD
              placeholder="john@company.com"
            />

            <SelectField
              label="Department"
              icon={FiBriefcase}
=======
              placeholder="john@example.com"
            />

            {/* Department */}
            <SelectField
              label="Department"
              icon={<FiBriefcase size={18} />}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              name="department"
              value={form.department}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.department}
              error={fieldErrors.department}
              options={departments.map((d) => ({
<<<<<<< HEAD
                value: d.department_id || d.id,
=======
                value: d.department_id,
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                label: d.name,
              }))}
            />

<<<<<<< HEAD
            <SelectField
              label="Designation"
              icon={FiUsers}
=======
            {/* Designation */}
            <SelectField
              label="Designation"
              icon={<FiUsers size={18} />}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              name="designation"
              value={form.designation}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.designation}
              error={fieldErrors.designation}
              disabled={!form.department}
<<<<<<< HEAD
              options={designations.map((d) => ({ value: d.id, label: d.name }))}
            />

            <Field
              label="Password"
              icon={FiLock}
=======
              options={designations.map((d) => ({
                value: d.id,
                label: d.name,
              }))}
            />

            {/* Password */}
            <Field
              label="Password"
              icon={<FiLock size={18} />}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.password}
              error={fieldErrors.password}
<<<<<<< HEAD
              placeholder="Min 8 chars, A-Z, 0-9, symbol"
            />

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Gender</label>
              <div className="flex flex-wrap gap-6 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                {["MALE", "FEMALE", "OTHER"].map((g) => (
                  <label key={g} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
=======
              placeholder="Create password"
              extra={
                passwordStrength && (
                  <p
                    className={`text-xs font-semibold ${
                      passwordStrength === "Strong"
                        ? "text-green-600"
                        : passwordStrength === "Medium"
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    Password Strength: {passwordStrength}
                  </p>
                )
              }
            />

            {/* Gender */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Gender
              </label>

              <div className="flex gap-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                {["MALE", "FEMALE", "OTHER"].map((g) => (
                  <label key={g} className="flex items-center gap-2">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
<<<<<<< HEAD
                    <span className="capitalize">{g.toLowerCase()}</span>
                  </label>
                ))}
              </div>
              {touched.gender && fieldErrors.gender && (
                <p className="text-xs text-rose-600 font-medium">{fieldErrors.gender}</p>
=======
                    <span className="text-sm capitalize">{g.toLowerCase()}</span>
                  </label>
                ))}
              </div>

              {touched.gender && fieldErrors.gender && (
                <p className="text-xs text-rose-600 font-semibold">
                  {fieldErrors.gender}
                </p>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              )}
            </div>
          </div>

<<<<<<< HEAD
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
=======
          {/* Button */}
          <button
            type="submit"
            disabled={loading || !isFormValid}
            className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-lg disabled:opacity-70 flex justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            ) : (
              <>
                Register Account <FiArrowRight />
              </>
            )}
          </button>

<<<<<<< HEAD
          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link className="text-blue-600 font-semibold hover:underline" to="/login">
=======
          {/* Login Link */}
          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link className="text-blue-600 font-semibold" to="/login">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

<<<<<<< HEAD
const Field = ({ label, icon, error, touched, ...props }) => {
  const IconComponent = icon;
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          <IconComponent size={17} />
        </span>
        <input
          {...props}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
        />
      </div>
      {touched && error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
};

const SelectField = ({ label, icon, options, touched, error, ...props }) => {
  const IconComponent = icon;
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          <IconComponent size={17} />
        </span>
        <select
          {...props}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none disabled:opacity-60"
        >
          <option value="">Select {label}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      {touched && error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
};
=======
/* ✅ Reusable Input Field */
const Field = ({
  label,
  icon,
  error,
  touched,
  extra,
  ...props
}) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-slate-700">{label}</label>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        {icon}
      </span>
      <input
        {...props}
        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg"
      />
    </div>
    {extra}
    {touched && error && (
      <p className="text-xs text-rose-600 font-semibold">{error}</p>
    )}
  </div>
);

/* ✅ Reusable Select Field */
const SelectField = ({
  label,
  icon,
  options,
  touched,
  error,
  ...props
}) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-slate-700">{label}</label>
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        {icon}
      </span>
      <select
        {...props}
        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg"
      >
        <option value="">Select {label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
    {touched && error && (
      <p className="text-xs text-rose-600 font-semibold">{error}</p>
    )}
  </div>
);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

export default Register;
