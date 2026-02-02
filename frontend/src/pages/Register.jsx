import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiUsers,
  FiLock,
  FiArrowRight,
} from "react-icons/fi";

const Register = () => {
  const navigate = useNavigate();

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
    }
    return "";
  };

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

    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();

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
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch Departments
  useEffect(() => {
    api.get("/departments").then((res) => setDepartments(res.data));
  }, []);

  // ✅ Fetch Designations based on Department
  useEffect(() => {
    if (!form.department) {
      setDesignations([]);
      return;
    }

    api
      .get(`/designations/${form.department}`)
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
            {error}
          </div>
        )}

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
              name="name"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.name}
              error={fieldErrors.name}
              placeholder="John Doe"
            />

            {/* Email */}
            <Field
              label="Email Address"
              icon={<FiMail size={18} />}
              name="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.email}
              error={fieldErrors.email}
              placeholder="john@example.com"
            />

            {/* Department */}
            <SelectField
              label="Department"
              icon={<FiBriefcase size={18} />}
              name="department"
              value={form.department}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.department}
              error={fieldErrors.department}
              options={departments.map((d) => ({
                value: d.department_id,
                label: d.name,
              }))}
            />

            {/* Designation */}
            <SelectField
              label="Designation"
              icon={<FiUsers size={18} />}
              name="designation"
              value={form.designation}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.designation}
              error={fieldErrors.designation}
              disabled={!form.department}
              options={designations.map((d) => ({
                value: d.id,
                label: d.name,
              }))}
            />

            {/* Password */}
            <Field
              label="Password"
              icon={<FiLock size={18} />}
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.password}
              error={fieldErrors.password}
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
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <span className="text-sm capitalize">{g.toLowerCase()}</span>
                  </label>
                ))}
              </div>

              {touched.gender && fieldErrors.gender && (
                <p className="text-xs text-rose-600 font-semibold">
                  {fieldErrors.gender}
                </p>
              )}
            </div>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading || !isFormValid}
            className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-lg disabled:opacity-70 flex justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                Register Account <FiArrowRight />
              </>
            )}
          </button>

          {/* Login Link */}
          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link className="text-blue-600 font-semibold" to="/login">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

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

export default Register;
