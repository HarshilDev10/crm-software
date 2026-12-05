import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiUsers,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUpload,
  FiArrowRight,
  FiCheckCircle,
} from "react-icons/fi";
import api from "../utils/RoutingApi";
import logo from "../assets/logo.png";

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

  const [previewUrl, setPreviewUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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
      const file = files?.[0] || null;
      setForm((prev) => ({ ...prev, image: file }));
      setPreviewUrl(file ? URL.createObjectURL(file) : "");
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
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-slate-100">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="lg:col-span-4 bg-slate-900 text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-indigo-600/25 blur-2xl" />
          <div className="relative z-10">
            <img src={logo} alt="CRM Logo" className="h-9 object-contain mb-8" />
            <h2 className="text-2xl font-bold tracking-tight leading-snug">
              Create Your Employee Account
            </h2>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              Set up your profile, department, and role to get instant access to assigned leads, tasks, and attendance.
            </p>
          </div>

          <div className="relative z-10 space-y-2.5 text-xs text-slate-300 border-t border-slate-800 pt-5">
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
              <span>Real-time notifications &amp; task updates</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
              <span>Unified calendar &amp; meeting tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
              <span>Secure HTTP-only cookie session</span>
            </div>
          </div>
        </div>

        {/* Right Registration Form */}
        <div className="lg:col-span-8 p-6 sm:p-9">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
              <p className="text-sm text-slate-500 mt-0.5">Fill in your details to register</p>
            </div>
            <p className="text-xs text-slate-500">
              Already registered?{" "}
              <Link className="text-blue-600 font-semibold hover:underline" to="/login">
                Sign In
              </Link>
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar Picker Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/70">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <FiUser size={22} className="text-slate-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">Profile Photo (Optional)</p>
                  <p className="text-xs text-slate-500 truncate">
                    {form.image ? form.image.name : "PNG or JPG square image works best"}
                  </p>
                </div>
              </div>

              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-xs font-semibold text-slate-700 cursor-pointer transition-colors shrink-0">
                <FiUpload size={14} />
                {form.image ? "Change Photo" : "Upload Photo"}
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Aligned Two-Column Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <FiLock size={16} />
                  </span>
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Min 8 chars, A-Z, 0-9, symbol"
                    className="w-full h-11 pl-10 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {touched.password && fieldErrors.password && (
                  <p className="text-xs text-rose-600 font-medium">{fieldErrors.password}</p>
                )}
              </div>

              {/* Gender Field aligned at exact input height */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Gender
                </label>
                <div className="grid grid-cols-3 gap-2 h-11 p-1 bg-slate-50 border border-slate-200 rounded-xl">
                  {["MALE", "FEMALE", "OTHER"].map((g) => {
                    const selected = form.gender === g;
                    return (
                      <label
                        key={g}
                        className={`flex items-center justify-center rounded-lg text-xs font-semibold capitalize cursor-pointer transition-all ${
                          selected
                            ? "bg-blue-600 text-white shadow-xs"
                            : "text-slate-600 hover:bg-white"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={selected}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className="sr-only"
                        />
                        {g.toLowerCase()}
                      </label>
                    );
                  })}
                </div>
                {touched.gender && fieldErrors.gender && (
                  <p className="text-xs text-rose-600 font-medium">{fieldErrors.gender}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Register Account <FiArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, icon, error, touched, ...props }) => {
  const IconComponent = icon;
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          <IconComponent size={16} />
        </span>
        <input
          {...props}
          className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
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
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          <IconComponent size={16} />
        </span>
        <select
          {...props}
          className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none disabled:opacity-60"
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
