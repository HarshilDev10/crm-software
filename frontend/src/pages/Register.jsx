import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/RoutingApi";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    designation: "",
    gender: "",
    password: ""
  });

  const [errors,setErrors] = useState({})

  const validateForm = () => {
    let newErrors = {};

    //Name
    if(!form.name.trim()) {
      newErrors.name = 'Name is required!'
    }

    //Email 
    if(!form.email.trim()) {
      newErrors.email = "Email is required!"
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address!"
    }

    // Department
  if (!form.department) {
    newErrors.department = "Please select a department";
  }

  // Designation
  if (!form.designation) {
    newErrors.designation = "Please select a designation";
  }

  // Gender
  if (!form.gender) {
    newErrors.gender = "Please select gender";
  }

  // Password
  if (!form.password) {
    newErrors.password = "Password is required";
  } else if (form.password.length < 6) {
    newErrors.password = "Password must be at least 6 characters";
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0; 

  }

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors((prev) => ({
    ...prev,
    [e.target.name]: ""
  }));
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if(!validateForm()){
      return
    }


    try {
      await api.post("/register", form);
      alert("Registered Successfully");
      navigate("/login");

      setForm({
        name: "",
        email: "",
        department: "",
        designation: "",
        gender: "",
        password: ""
      });
    } catch (error) {
      console.log(error);
      alert("Failed to register!");
    }
  };

  // Fetch departments
  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Fetch designations when department changes
  useEffect(() => {
    const departmentId = form.department; // ✅ DECLARE FIRST

    if (!departmentId) {
      setDesignations([]);
      setForm((prev) => ({ ...prev, designation: "" }));
      return;
    }

    const fetchDesignations = async () => {
      try {
        const res = await api.get(`/designations/${departmentId}`);
        setDesignations(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    fetchDesignations();
  }, [form.department]);

  return (

    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <form
        className="w-full max-w-md bg-white shadow-lg rounded-xl p-6 space-y-6"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold text-center text-blue-600">
          Create Your Account
        </h2>

        {/* Full Name */}
        <div>
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label> */}
          <input
            type="text"
            onChange={handleChange}
            value={form.name}
            name="name"
            placeholder="Enter your full name"
            className="w-full border-gray-300 rounded-md bg-gray-100 text-gray-700 px-4 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          />
          {
            errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )
          }
        </div>

        {/* Email */}
        <div>
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label> */}
          <input
            type="email"
            value={form.email}
            name="email"
            onChange={handleChange}
            placeholder="Enter your email"
            className="w-full  border-gray-300 rounded-md bg-gray-100 text-gray-700 px-4 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          />
          {errors.email && (
  <p className="text-xs text-red-600 mt-1">{errors.email}</p>
)}
        </div>

        {/* Department Dropdown */}
        <div>
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Department
          </label> */}
          <select
            name="department"
            value={form.department}
            onChange={handleChange}
            className="w-full  border-gray-300 rounded-md bg-gray-100 text-gray-700 px-4 py-2 text-sm focus:border-blue-500"
          >
            <option value="">Select department</option>

            {departments.map((item) => (
              <option key={item.department_id} value={item.department_id}>
                {item.name}
              </option>
            ))}
          </select>
          {errors.department && (
  <p className="text-xs text-red-600 mt-1">{errors.department}</p>
)}
        </div>

        {/* Designation Dropdown */}
        <div>
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Designation
          </label> */}
          <select
            name="designation"
            value={form.designation}
            onChange={handleChange}
            className="w-full  border-gray-300 rounded-md bg-gray-100 text-gray-700 px-4 py-2 text-sm focus:border-blue-500"
            disabled={!form.department}
          >
            <option value="">Select designation</option>

            {designations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {errors.designation && (
  <p className="text-xs text-red-600 mt-1">{errors.designation}</p>
)}
        </div>

        {/* Gender */}
        <div>
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Gender
          </label> */}

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="MALE"
                checked={form.gender === "MALE"}
                onChange={handleChange}
              />
              <span className="text-sm">Male</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="FEMALE"
                checked={form.gender === "FEMALE"}
                onChange={handleChange}
              />
              <span className="text-sm">Female</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="OTHER"
                checked={form.gender === "OTHER"}
                onChange={handleChange}
              />
              <span className="text-sm">Others</span>
            </label>
          </div>
          {errors.gender && (
  <p className="text-xs text-red-600 mt-1">{errors.gender}</p>
)}
        </div>

        {/* Password */}
        <div>
          {/* <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label> */}
          <input
            type="password"
            value={form.password}
            name="password"
            onChange={handleChange}
            placeholder="Create password"
            className="w-full  border-gray-300 rounded-md bg-gray-100 text-gray-700 px-4 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          />
          {errors.password && (
  <p className="text-xs text-red-600 mt-1">{errors.password}</p>
)}
        </div>

        

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700 transition"
        >
          Register
        </button>

        <div>
          <p className="text-center italic"><Link to={'/login'} className="text-gray-700 ">Already have an account ?</Link></p>
        </div>
      </form>
    </div>
  );
};

export default Register;
