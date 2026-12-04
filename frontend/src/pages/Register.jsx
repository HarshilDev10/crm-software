import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiUsers,
  FiLock,
  FiArrowRight,
} from "react-icons/fi";
import api from "../utils/RoutingApi";

const Register = () => {
  const navigate = useNavigate();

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
    }
    return "";
  };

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

    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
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
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api
      .get("/departments")
      .then((res) => setDepartments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    if (!form.department) {
      setDesignations([]);
      return;
    }

    api
      .get(`/designations/${form.department}`)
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
            {error}
          </div>
        )}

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
              name="name"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.name}
              error={fieldErrors.name}
              placeholder="John Doe"
            />

            <Field
              label="Email Address"
              icon={FiMail}
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.email}
              error={fieldErrors.email}
              placeholder="john@company.com"
            />

            <SelectField
              label="Department"
              icon={FiBriefcase}
              name="department"
              value={form.department}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.department}
              error={fieldErrors.department}
              options={departments.map((d) => ({
                value: d.department_id || d.id,
                label: d.name,
              }))}
            />

            <SelectField
              label="Designation"
              icon={FiUsers}
              name="designation"
              value={form.designation}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.designation}
              error={fieldErrors.designation}
              disabled={!form.department}
              options={designations.map((d) => ({ value: d.id, label: d.name }))}
            />

            <Field
              label="Password"
              icon={FiLock}
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              touched={touched.password}
              error={fieldErrors.password}
              placeholder="Min 8 chars, A-Z, 0-9, symbol"
            />

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Gender</label>
              <div className="flex flex-wrap gap-6 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                {["MALE", "FEMALE", "OTHER"].map((g) => (
                  <label key={g} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <span className="capitalize">{g.toLowerCase()}</span>
                  </label>
                ))}
              </div>
              {touched.gender && fieldErrors.gender && (
                <p className="text-xs text-rose-600 font-medium">{fieldErrors.gender}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Register Account <FiArrowRight />
              </>
            )}
          </button>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link className="text-blue-600 font-semibold hover:underline" to="/login">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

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

export default Register;
