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
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* PAGE TITLE */}
    <div className="mb-6 text-left">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">
        Users
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Manage all users registered in the system.
      </p>
    </div>

    {/* SEARCH + DATE + ADD */}
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

      {/* SEARCH */}
      <div className="relative w-full sm:max-w-sm">
        <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
        <input
          type="search"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-md focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap gap-3 justify-between">
        <input
          value={selectedDate}
          type="date"
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-4 py-2 rounded-xl bg-white shadow-md"
        />

        <button
          onClick={() => setAddModal(true)}
          className="px-4 py-2 rounded-xl bg-blue-100 text-blue-700 shadow
                     hover:bg-blue-700 hover:text-white flex items-center gap-2"
        >
          <FiPlus size={18} />
          <span className="hidden sm:inline">Add User</span>
        </button>
      </div>
    </div>

    {/* ================= MOBILE VIEW (CARDS) ================= */}
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {paginatedUsers.map((item) => (
        <div
          key={item.id}
          className="bg-white p-4 rounded-xl shadow border border-gray-200"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500">{item.email}</p>
            </div>

            <span
              className={`px-2 py-1 text-xs rounded-full font-medium capitalize ${
                item.role === "admin"
                  ? "bg-green-100 text-green-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {item.role}
            </span>
          </div>

          <div className="text-sm text-gray-600 mt-3 space-y-1">
            <p>
              <strong>Department:</strong>{" "}
              {item.department || "Admin"}
            </p>
            <p>
              <strong>Designation:</strong>{" "}
              {item.designation || "Admin"}
            </p>
            <p>
              <strong>Joined:</strong>{" "}
              {formatDate(item.created_at)}
            </p>
          </div>

          <div className="flex justify-end gap-4 mt-4">
            <button
              onClick={() => handleEdit(item)}
              className="text-blue-600"
            >
              <FiEdit size={18} />
            </button>

            <button
              onClick={() => handleDelete(item.id)}
              className="text-red-600"
            >
              <FiTrash size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>

    {/* ================= DESKTOP VIEW (TABLE) ================= */}
    <div className="hidden md:block bg-white rounded-2xl shadow-lg border border-gray-200 overflow-x-auto">

      <table className="w-full text-sm">
        <thead className="bg-gray-200 text-gray-700">
          <tr>
            <th className="p-3">ID</th>
            <th className="p-3">Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Department</th>
            <th className="p-3">Designation</th>
            <th className="p-3">Registered</th>
            <th className="p-3">Duration</th>
            <th className="p-3">Role</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>

        <tbody>
          {paginatedUsers.map((item, index) => (
            <tr
              key={item.id}
              className={`${
                index % 2 === 0 ? "bg-white" : "bg-gray-100"
              } hover:bg-gray-200 transition`}
            >
              <td className="p-3">{item.id}</td>
              <td className="p-3 font-medium">{item.name}</td>
              <td className="p-3">{item.email}</td>
              <td className="p-3">{item.department || "Admin"}</td>
              <td className="p-3">{item.designation || "Admin"}</td>

              <td className="p-3">
                <Badge color="blue">
                  {formatDate(item.created_at)}
                </Badge>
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
                <span
                  className={`px-3 py-1 text-xs rounded-xl font-medium capitalize ${
                    item.role === "admin"
                      ? "bg-green-200 text-green-700"
                      : "bg-blue-200 text-blue-700"
                  }`}
                >
                  {item.role}
                </span>
              </td>

              <td className="p-3">
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => handleEdit(item)}
                    className="text-blue-600"
                  >
                    <FiEdit size={18} />
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600"
                  >
                    <FiTrash size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* PAGINATION */}
    {filteredUsers.length > 0 && (
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 border rounded-lg disabled:opacity-40 text-blue-600 hover:bg-blue-600 hover:text-white"
        >
          Prev
        </button>

        <span className="text-blue-600">
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className="px-4 py-2 border rounded-lg disabled:opacity-40 text-blue-600 hover:bg-blue-600 hover:text-white"
        >
          Next
        </button>
      </div>
    )}

  </div>
);



}

export default Users
