import React, { useEffect, useState } from "react";
import Badge from "../../components/ui/Badge";
import { FiEdit, FiTrash, FiSearch, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import ExportToExcel from "../../components/admin/ExportToExcel";

/* ================= CONSTANT EMPTY FORM ================= */

const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [filteredDesignations, setFilteredDesignations] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  // const [selectedDate, setSelectedDate] = useState("");

  const [addModal, setAddModal] = useState(false);

  const [editModal, setEditModal] = useState(false);
const [editingId, setEditingId] = useState(null);

const [form, setForm] = useState({
  name: "",
  department_id: "",
  designation_id: "",
  gender: ""
});



  /* ================= RESET ================= */
  const resetForm = () => {
    setForm({
    name: "",
    department_id: "",
    designation_id: "",
    gender: ""
  });
    setFilteredDesignations([]);
    setEditingId(null);
  };

  /* ================= FETCH ================= */
  const fetchUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data || []);
  };

  const fetchDepartments = async () => {
    const res = await api.get("/admins/departments");
    setDepartments(res.data || []);
  };

  const fetchDesignations = async () => {
    const res = await api.get("/admins/designations");
    setDesignations(res.data || []);
  };

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
    fetchDesignations();
  }, []);


  /* ================= HANDLERS ================= */
  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const openAddModal = () => {
    resetForm();
    setAddModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post("/register", form);
    toast.success("User added successfully");
    setAddModal(false);
    resetForm();
    fetchUsers();
  };

const openEditModal = (user) => {
  setEditingId(user.id);

  setForm({
    name: user.name,
    department_id: user.department,     
    designation_id: user.designation,   
    gender: user.gender
  });

  setEditModal(true);
};


const handleUpdate = async (e) => {
  e.preventDefault();

  await api.put(
  `/users/${editingId}`,
  {
    name: form.name,
    department: form.department_id,
    designation: form.designation_id,
    gender: form.gender
  },
  { withCredentials: true }
);


  toast.success("User updated");
  setEditModal(false);
  fetchUsers();
};



  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete user?")) return;
    await api.delete(`/admin/users/${id}`);
    toast.success("User deleted successfully");
    fetchUsers();
  };

  /* ================= FILTER ================= */
  const filteredUsers = users.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const diff = Date.now() - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };

  useEffect(() => {
  if (!form.department_id) return;

  setFilteredDesignations(
    designations.filter(
      (d) => d.department_id === Number(form.department_id)
    )
  );
}, [form.department_id, designations]);


  /* ================= JSX (DESIGN UNCHANGED) ================= */
  return (
    <div className="p-8 w-full bg-gray-50">

      {/* HEADER */}
      <div className="mb-6">
      <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-800">
        Users
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Manage all the users assigned by system.
      </p>
    </div>

      {/* SEARCH + ADD */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="relative w-72">

          <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-md"
            />
           
        </div>

        <div className="flex gap-5">
        <button
          onClick={openAddModal}
          className="px-5 py-2  rounded-xl bg-blue-100 text-blue-600 shadow hover:bg-blue-600 hover:text-white flex items-center gap-2"
          >
          <FiPlus size={18} />
          Add User
        </button>
        <ExportToExcel
  apiUrl="http://localhost:5000/users"
  filename="Users_Report"
  buttonText="Export Users"
/>
          </div>
      </div>

      {/* MOBILE CARD VIEW */}
      {
        filteredUsers.map((item) => (
          <div className="rounded-lg md:hidden shadow-md bg-white h-auto w-full mt-5 p-3">
        <div>
          <div className="flex justify-between">
          <p>{item.name}</p>
          {item.role === 'admin' ? (
            <p className="capitalize rounded-lg px-2 py-0 bg-green-100 text-green-600 text-center">{item.role}</p>
          ):(
            <p className="capitalize rounded-lg px-2 py-0 bg-blue-100 text-blue-600 text-center">{item.role}</p>
          )}
          </div>
          
          <p className="text-gray-700">{item.email}</p>
          <p className="text-gray-700">{formatDate(item.created_at)}</p>
          <div className="flex justify-between">
          <p className="text-gray-700">User ID : {item.id}</p>
          <p className="flex gap-2">
            <FiEdit
                    className="text-blue-600 cursor-pointer"
                    onClick={() => openEditModal(item)}
                  />
                  <FiTrash
                    className="text-red-600 cursor-pointer"
                    onClick={() => handleDelete(item.id)}
                  />
          </p>
                    </div>
        </div>
      </div>
          )
      )
      }

      {/* TABLE DESKTOP VIEW*/}
      <div className="mt-10 hidden md:block bg-white rounded-2xl shadow-lg overflow-hidden ">
        <table className="w-full text-sm">
          <thead className="bg-gray-200 ">
            <tr>
              <th className="p-3">User ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Registered</th>
              <th className="p-3">Duration</th>
              <th className="p-3">Role</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((item, index) => (
              <tr key={item.id} className={index % 2 ? "bg-gray-100" : ""}>
                <td className="p-3">{item.id}</td>
                <td className="p-3 font-medium">{item.name}</td>
                <td className="p-3">{item.email}</td>
                <td className="p-3">
                  <Badge color="blue">{formatDate(item.created_at)}</Badge>
                </td>
                <td className="p-3">
                  <Badge color="green">{timeAgo(item.created_at)}</Badge>
                </td>
                <td className="p-3">{item.role}</td>
                <td className="p-3 flex justify-center gap-4">
                  <FiEdit
                    className="text-blue-600 cursor-pointer"
                    onClick={() => openEditModal(item)}
                  />
                  <FiTrash
                    className="text-red-600 cursor-pointer"
                    onClick={() => handleDelete(item.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

          {addModal && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white w-[420px] rounded-xl p-6 shadow-xl">

      <h2 className="text-xl font-semibold mb-4 text-gray-800">
        Add New User
      </h2>

      <form className="space-y-4" onSubmit={handleSubmit}>

        {/* NAME */}
        <div>
          <label className="block text-sm text-left font-medium text-gray-700">
            Full Name
          </label>
          <input
            type="text"
            name='name'
            value={form.name}
            onChange={handleChange}
            placeholder="Enter full name"
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="block text-sm text-left font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            placeholder="Enter email"
            name='email'
            value={form.email}
            onChange={handleChange}
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* PASSWORD */}
        <div>
          <label className="block text-sm text-left font-medium text-gray-700">
            Password
          </label>
          <input
            type="password"
            placeholder="Enter password"
            name='password'
            value={form.password}
            onChange={handleChange}
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* DEPARTMENT */}
        <div>
          <label className="block text-sm text-left font-medium text-gray-700">
            Department
          </label>
          <select
  className="w-full border rounded-lg p-2"
  value={form.department}
  onChange={(e) => {
    const deptName = e.target.value;

    // Save department NAME into form
    setForm((prev) => ({
      ...prev,
      department: deptName,
      designation: "" // reset designation
    }));

    // Find selected department object
    const selectedDept = departments.find(
      (d) => d.name === deptName
    );

    // Filter designations using department_id
    const filtered = designations.filter(
      (d) => d.department_id === selectedDept?.department_id
    );

    setFilteredDesignations(filtered);
  }}
>
  <option value="">Select Department</option>
  {departments.map((item) => (
    <option key={item.department_id} value={item.name}>
      {item.name}
    </option>
  ))}
</select>


        </div>

        {/* DESIGNATION */}
        <div>
          <label className="block text-sm text-left font-medium text-gray-700">
            Designation
          </label>
          <select
  className="w-full border rounded-lg p-2"
  value={form.designation}
  onChange={(e) =>
    setForm((prev) => ({
      ...prev,
      designation: e.target.value
    }))
  }
  disabled={!form.department}
>
  <option value="">Select Designation</option>
  {filteredDesignations.map((item) => (
    <option key={item.id} value={item.name}>
      {item.name}
    </option>
  ))}
</select>


        </div>

        {/* GENDER */}
        <div>
          <label className="block text-sm text-left font-medium text-gray-700">
            Gender
          </label>
          <select className="w-full border rounded-lg p-2" name='gender' onChange={handleChange} value={form.gender}>
            <option value="">Select Gender</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-700 hover:text-white hover:cursor-pointer"
            onClick={()=>setAddModal(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:cursor-pointer"
          >
            Add User
          </button>
        </div>

      </form>
    </div>
  </div>
)}

{editModal && (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
    <div className="bg-white p-6 rounded-xl w-[420px]">

      <h2 className="text-xl font-semibold mb-4">Edit User</h2>

      <form onSubmit={handleUpdate} className="space-y-4">

        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          placeholder="Full Name"
        />

        <select
  value={form.department_id}
  onChange={(e) =>
    setForm((prev) => ({
      ...prev,
      department_id: Number(e.target.value),
      designation_id: "" // reset designation when department changes
    }))
  }
  className="w-full border p-2 rounded"
>
  <option value="">Select Department</option>
  {departments.map((d) => (
    <option key={d.department_id} value={d.department_id}>
      {d.name}
    </option>
  ))}
</select>


        <select
  value={form.designation_id}
  onChange={(e) =>
    setForm((prev) => ({
      ...prev,
      designation_id: e.target.value
    }))
  }
  disabled={!form.department_id}
  className="w-full border p-2 rounded"
>
  <option value="">Select Designation</option>
  {filteredDesignations.map((d) => (
    <option key={d.id} value={d.id}>
      {d.name}
    </option>
  ))}
</select>


        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        >
          <option value="">Select Gender</option>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="OTHER">Other</option>
        </select>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setEditModal(false)}
            className="px-4 py-2 bg-gray-200 rounded"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Update
          </button>
        </div>

      </form>
    </div>
  </div>
)}




    </div>
  );
};
export default Users;
