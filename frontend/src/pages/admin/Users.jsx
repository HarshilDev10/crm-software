import React from 'react'
import { useEffect } from 'react';
import { useState } from 'react';
import Badge  from '../../components/ui/Badge';
import { FiEdit, FiTrash, FiSearch, FiPlus } from "react-icons/fi";
import toast from 'react-hot-toast';
import api from '../../utils/RoutingApi';


const Users = () => {
    const [users,setUsers] = useState([]);
    const [searchTerm,setSearchTerm] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [addModal, setAddModal] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [form,setForm] = useState({
      name:"",
      email:"",
      password:"",
      role:"user",
      created_at:"",
      department_id:"",
      designation_id:"",
      gender:""
    });
    const [ departments , setDepartments] = useState([]);
    const [ designations , setDesignations] = useState([]);
const [editingUserId, setEditingUserId] = useState(null);
const [filteredDesignations, setFilteredDesignations] = useState([]);


    const fetchDepartments = async () => {
      try{
        const res = await api.get('/admins/departments')
        setDepartments(res.data)
      }catch(err){
        console.log(err)
      }
    }

    const fetchDesignations = async () => {
      try{
        const res = await api.get('/admins/designations')
        setDesignations(res.data)
      }catch(err){
        console.log(err)
      }
    }

    const handleEdit = (user) => {
  // 1. Store user id
  setEditingUserId(user.id);

  // 2. Open edit modal
  setEditModal(true);

  // 3. Load user data into form
  setForm({
    name: user.name,
    email: user.email,
    password: user.password,
    role: user.role,
    department: user.department,
    designation: user.designation,
    gender: user.gender
  });

  // 4. Pre-filter designations based on department
  const selectedDept = departments.find(
    (d) => d.name === user.department
  );

  if (selectedDept) {
    const filtered = designations.filter(
      (des) => des.department_id === selectedDept.department_id
    );
    setFilteredDesignations(filtered);
  }
};

const handleUpdate = async (e) => {
  e.preventDefault();

  if (!editingUserId) {
    toast.error("Invalid user selected");
    return;
  }

  try {
    await api.put(
      `/users/${editingUserId}`,
      form
    );

    toast.success("User updated successfully");

    setEditModal(false);
    setEditingUserId(null);
    fetchUsers();
  } catch (err) {
    console.log(err);
    toast.error("Failed to update user");
  }
};

    const fetchUsers = async () => {
        try{
            const response = await api.get('/users')
            setUsers(response.data)
        }catch (err){
            console.log('Error Fetching Users!',err)
        }
    }

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        await api.post("/register", form);

    setForm({
      name: "",
      email: "",
      password: "",
      role:'user',
      department: "",
      designation: "",
      gender: ""
    });
 
    setFilteredDesignations([]);
    setAddModal(false);
    fetchUsers();
  } catch (err) {
    console.log("User creation failed", err);
  }
};


    const timeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;

  return formatDate(dateString);
};

const handleChange = (e) => {
  const {name,value} = e.target;

  setForm((prev) => ({
    ...prev,[name]:value
  }))
}


    const filteredUsers = users.filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.email.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.id).toLowerCase().includes(searchTerm.toLowerCase()) ;

        // DATE FILTER
  const matchesDate =
    selectedDate === ""
      ? true
      : new Date(item.created_at).toISOString().split("T")[0] === selectedDate;


        return matchesSearch && matchesDate
    })

    const items_per_page = 8;
    const [currentPage, setCurrentPage] = useState(1);
    
    const totalPages = Math.max(
      1,
      Math.ceil(filteredUsers.length / items_per_page)
    );
    
    useEffect(() => {
      if (filteredUsers.length === 0) {
        setCurrentPage(1);
      } else if (currentPage > totalPages) {
        setCurrentPage(totalPages);
      }
    }, [filteredUsers.length, totalPages]);
    
    const startIndex = (currentPage - 1) * items_per_page;
    const endIndex = startIndex + items_per_page;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
    
  
    const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this user?")) {
    return;
  }

  try {
    await api.delete(`/admin/users/${id}`);
    toast.success("User deleted successfully!");
    fetchUsers();
  } catch (err) {
    toast.error("Error deleting user!");
    console.log(err);
  }
};


    useEffect(() => {
        fetchUsers();
        fetchDepartments();
      fetchDesignations();
    },[])

    const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
    
  return (
  <div className="p-8 w-full bg-gray-50 text-center">

    {/* PAGE TITLE */}
    <h1 className="text-4xl font-bold text-gray-800 mb-2 text-left">Users</h1>
    <p className="text-gray-500 mb-6 text-left">Manage all users registered in the system.</p>

    {/* SEARCH + DATE + ADD USER */}
    <div className="flex justify-between items-center flex-wrap gap-4">

      {/* SEARCH BAR WITH ICON */}
      <div className="relative w-72">
        <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
        <input
          type="search"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-md
                     focus:ring-2 focus:ring-blue-200 transition hover:cursor-pointer"
        />
      </div>

      <div className="flex gap-3 items-center">

        {/* DATE FILTER */}
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-4 py-2 rounded-xl bg-white shadow-md hover:cursor-pointer"
        />

        {/* ADD USER BUTTON */}
        <button className="px-5 py-2 rounded-xl bg-blue-100 text-blue-600 shadow 
                           hover:bg-blue-600 hover:text-white transition flex items-center gap-2 hover:cursor-pointer"
                           onClick={()=>setAddModal(true)}>
          <FiPlus size={18} />
          Add User
        </button>

      </div>
    </div>

    {/* USERS TABLE */}
    <div className="mt-10 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">

      <table className="w-full border-collapse text-sm">
        <thead className="bg-gray-200 text-gray-700">
          <tr>
            <th className="p-3 font-semibold">User ID</th>
            <th className="p-3 font-semibold">Name</th>
            <th className="p-3 font-semibold">Email</th>
            <th className="p-3 font-semibold">Department</th>
            <th className="p-3 font-semibold">Designation</th>
            <th className="p-3 font-semibold">Registered On</th>
            <th className="p-3 font-semibold">Duration</th>
            <th className="p-3 font-semibold">Role</th>
            <th className="p-3 text-center font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody>
          {paginatedUsers.map((item, index) => (
            <tr
              key={item.id}
              className={`transition ${
                index % 2 === 0 ? "bg-white" : "bg-gray-100"
              } hover:bg-gray-200`}
            >

              <td className="p-3">{item.id}</td>
              <td className="p-3 font-medium text-gray-900">{item.name}</td>
              <td className="p-3">{item.email}</td>
              <td className="p-3">{item.department ? item.department : "Admin" }  </td>
              <td className="p-3">{item.designation && item.department ? item.designation : "Admin"}</td>

              <td className="p-3">
                <Badge color="blue">{formatDate(item.created_at)}</Badge>
              </td>

              <td className="p-3">
                <Badge
                  color={
                    timeAgo(item.created_at) === "Today"
                      ? "green"
                      : timeAgo(item.created_at) === "Yesterday"
                      ? "yellow"
                      : "red"
                  }
                >
                  {timeAgo(item.created_at)}
                </Badge>
              </td>
              <td className="p-3 text-center">
  <button
    className={`px-3 py-1 text-xs rounded-xl font-medium hover:cursor-pointer
      ${
        item.role === "admin"
          ? "bg-green-200 text-green-600 capitalize"
          : item.role === "user"
          ? "bg-blue-200 text-blue-600 capitalize"
          : "bg-gray-200 text-gray-700 capitalize"
      }
    `}
  >
    {item.role}
  </button>
</td>


              {/* ACTION ICONS */}
              <td className="p-3 text-center">
                <div className="flex items-center justify-center gap-4">

                  {/* EDIT */}
                  <button
                    className="text-blue-600 hover:text-blue-800 transition hover:cursor-pointer"
                    onClick={()=>handleEdit(item)}
                  >
                    <FiEdit size={18} />
                  </button>

                  {/* DELETE */}
                  <button
                    className="text-red-600 hover:text-red-800 transition hover:cursor-pointer"
                    onClick={()=>handleDelete(item.id)}
                  >
                    <FiTrash size={18} />
                  </button>

                </div>
              </td>

            </tr>
          ))}
        </tbody>

      </table>
      {filteredUsers.length > 0 && (
  <div className="flex justify-center items-center gap-4 mt-6">
    <button
      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
      disabled={currentPage === 1}
      className="px-4 py-2 border rounded-lg disabled:opacity-40 text-blue-600 mb-5 hover:cursor-pointer hover:bg-blue-600 hover:text-white"
    >
      Prev
    </button>

    <span className="text-blue-600 mb-5">
      Page {currentPage} of {totalPages}
    </span>

    <button
      onClick={() =>
        setCurrentPage((p) => Math.min(totalPages, p + 1))
      }
      disabled={currentPage === totalPages}
      className="px-4 py-2 border rounded-lg disabled:opacity-40 text-blue-600 mb-5 hover:cursor-pointer hover:bg-blue-600 hover:text-white"
    >
      Next
    </button>
  </div>
)}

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
  value={form.department_id}
  onChange={(e) => {
    const deptId = Number(e.target.value);

    // Save department NAME into form
    setForm((prev) => ({
      ...prev,
      department_id: deptId,
      designation_id: "" // reset designation
    }));

    // Filter designations using department_id
    const filtered = designations.filter(
      (d) => d.department_id === deptId
    );

    setFilteredDesignations(filtered);
  }}
>
  <option value="">Select Department</option>
  {departments.map((item) => (
    <option key={item.department_id} value={item.department_id}>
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
  value={form.designation_id}
  onChange={(e) =>
    setForm((prev) => ({
      ...prev,
      designation_id:Number( e.target.value)
    }))
  }
  disabled={!form.department}
>
  <option value="">Select Designation</option>
  {filteredDesignations.map((item) => (
    <option key={item.id} value={item.id}>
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
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white w-[420px] rounded-xl p-6 shadow-xl">

      <h2 className="text-xl font-semibold mb-4 text-gray-800">
        Edit User
      </h2>

      <form className="space-y-4" onSubmit={handleUpdate}>

        {/* FULL NAME */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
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
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            name='email'
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email"
            disabled
            className="w-full border rounded-lg p-2 bg-gray-100"
          />
        </div>

        {/* PASSWORD */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            type="text"
            name='password'
            value={form.password}
            onChange={handleChange}
            placeholder="Enter new password"
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* DEPARTMENT */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Department
          </label>
          <select
  className="w-full border rounded-lg p-2"
  value={form.department}
  onChange={(e) => {
    const deptName = e.target.value;

    setForm((prev) => ({
      ...prev,
      department: deptName,
      designation: ""
    }));

    const selectedDept = departments.find(
      (d) => d.name === deptName
    );

    const filtered = designations.filter(
      (des) => des.department_id === selectedDept?.department_id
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
          <label className="block text-sm font-medium text-gray-700">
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
          <label className="block text-sm font-medium text-gray-700">
            Gender
          </label>
          <select className="w-full border rounded-lg p-2" name='gender' value={form.gender} onChange={handleChange}>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => setEditModal(false)}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Update User
          </button>
        </div>

      </form>
    </div>
  </div>
)}


  </div>
);


}

export default Users
