import React, { useEffect, useState } from 'react'
import { FiEdit, FiTrash, FiSearch, FiPlus } from "react-icons/fi";
import toast from 'react-hot-toast';
import api from '../../utils/RoutingApi';

const Departments = () => {
    const [departments , setDepartments ] = useState([]);
    const [isModal , setIsModal] = useState(false);
    const [EditModal , setEditModal] = useState(false);
    const [form , setForm] = useState({
        name:"",
        description:"",
        status:"",
    })
    const [searchTerm,setSearchTerm] = useState("")
    const [statusFilter,setStatusFilter] = useState("all")

    const filteredDepartments = departments.filter((item)=>{
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.description?.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.department_id).includes(searchTerm) || item.status.toLowerCase().includes(searchTerm.toLowerCase())



    const matchesStatus =
  statusFilter === "all"
    ? true
    : statusFilter === "active"
    ? item.status === "ACTIVE"
    : item.status === "INACTIVE";


      return matchesSearch && matchesStatus
    })

    const openEditModal = (item) =>{
        setEditForm({
            department_id:item.department_id,
            name:item.name,
            description:item.description,
            status:item.status === "ACTIVE"
        })
        setEditModal(true);
    }

    const [editForm, setEditForm] = useState({
        department_id:"",
        name:"",
        description:"",
        status:false
    })

    const items_per_page = 10;
const [currentPage, setCurrentPage] = useState(1);

const totalPages = Math.max(
  1,
  Math.ceil(filteredDepartments.length / items_per_page)
);

useEffect(() => {
  if (filteredDepartments.length === 0) {
    setCurrentPage(1);
  } else if (currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [filteredDepartments.length, totalPages]);

const startIndex = (currentPage - 1) * items_per_page;
const endIndex = startIndex + items_per_page;
const paginatedDepartments = filteredDepartments.slice(startIndex, endIndex);

    const fetchDepartments = async () => {
        try{
            const response = await api.get('/admins/departments')
            setDepartments(response.data);
        }catch(error){
            console.log("Error Fetching Departments : ",error)
        }
    }

    useEffect(()=>{
        fetchDepartments();
    },[])

    const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

    const handleChange = ((e) => {
        setForm({...form,[e.target.name]:e.target.value})
    })

    const handleSave = async (e) => {
        e.preventDefault();
        try{
            await api.post('/admins/departments',{
                name:form.name,
                description:form.description,
                status: form.status ? "ACTIVE" : "INACTIVE"

            })
            setForm({
                name:"",
                description:"",
                status:false
            })
            toast.success('Department Added Successfully!')
            setIsModal(false)
            fetchDepartments();
        }catch(err){
            console.log(err)
            toast.error('Failed to add department!')
        }
    }

    const handleEdit = async (e) => {
        e.preventDefault();
        try{
            await api.put(`/admins/departments/${editForm.department_id}`,{
                name: editForm.name,
                description: editForm.description,
                status: editForm.status ? "ACTIVE" : "INACTIVE"

            })
            setEditModal(false);
            fetchDepartments();
            toast.success('Department Updated Successfully!')
        } catch (err){
            console.log(err)
            toast.error('Failed to save the edits!')
        }
    }

    const handleDelete = async (department_id) => {
        if(!window.confirm("Are you sure you want to delete this department?")) return;

        try{
            await api.delete(`/admins/departments/${department_id}`)
            toast.success('Department Deleted Successfully!')
            fetchDepartments();
        }catch (err){
            console.log(err)
            toast.error('Error Deleting Department!')
        }

    }

  return (
  <div className="p-8 w-full bg-gray-50">

    {/* PAGE TITLE */}
    <h1 className="text-4xl font-bold text-gray-800 mb-2">Departments</h1>
    <p className="text-gray-500 mb-8">Create, edit and manage organization departments.</p>

    {/* SEARCH + FILTER + ADD */}
    <div className="flex justify-between items-center flex-wrap gap-4">

      {/* SEARCH BAR WITH ICON */}
      <div className="relative w-72">
        <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
        <input
          type="search"
          placeholder="Search departments..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-md 
                     focus:ring-2 focus:ring-blue-200 hover:cursor-pointer"
        />
      </div>

      {/* RIGHT BUTTONS */}
      <div className="flex items-center gap-3">

        {/* STATUS FILTER */}
        <select
          className="px-3 py-2 rounded-xl bg-white shadow-md hover:cursor-pointer"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {/* ADD BUTTON WITH ICON */}
        <button
          className="px-4 py-2 rounded-xl bg-blue-100 text-blue-700 shadow-md hover:text-white hover:bg-blue-700 hover:cursor-pointer 
                     transition flex items-center gap-2 hover:cursor-pointer"
          onClick={() => setIsModal(true)}
        >
          <FiPlus size={18} />
          Add Department
        </button>

      </div>
    </div>

    {/* TABLE */}
    <div className="mt-10 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">

      <table className="w-full">
        <thead className="bg-gray-200 text-gray-700 text-sm">
          <tr>
            <th className="p-3 text-left font-semibold">ID</th>
            <th className="p-3 text-left font-semibold">Name</th>
            <th className="p-3 text-left font-semibold">Description</th>
            <th className="p-3 text-center font-semibold">Status</th>
            <th className="p-3 text-center font-semibold">Created</th>
            <th className="p-3 text-center font-semibold">Updated</th>
            <th className="p-3 text-center font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody>
          {paginatedDepartments.length > 0 ? (
            paginatedDepartments.map((item, index) => (
              <tr
                key={item.department_id}
                className={`text-sm transition ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-100"
                } hover:bg-gray-200`}
              >
                <td className="p-3">{item.department_id}</td>
                <td className="p-3 font-medium text-gray-800">{item.name}</td>
                <td className="p-3">{item.description}</td>

                {/* STATUS BADGE */}
                <td className="p-3 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {item.status === "ACTIVE" ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="p-3 text-center">{formatDate(item.created_at)}</td>
                <td className="p-3 text-center">{formatDate(item.updated_at)}</td>

                {/* ICON ACTIONS */}
                <td className="p-3">
                  <div className="flex justify-center gap-4">

                    {/* EDIT ICON */}
                    <button
                      className="text-blue-600 hover:text-blue-800 hover:cursor-pointer transition"
                      onClick={() => openEditModal(item)}
                    >
                      <FiEdit size={18} />
                    </button>

                    {/* DELETE ICON */}
                    <button
                      className="text-red-600 hover:text-red-800 hover:cursor-pointer transition"
                      onClick={() => handleDelete(item.department_id)}
                    >
                      <FiTrash size={18} />
                    </button>

                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan="7"
                className="text-center text-gray-500 py-6"
              >
                No departments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {filteredDepartments.length > 0 && (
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

    {/* ADD MODAL */}
    {isModal && (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-2xl w-[420px] shadow-xl border border-gray-200 relative">

          {/* CLOSE */}
          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:cursor-pointer"
            onClick={() => setIsModal(false)}
          >
            ✖
          </button>

          <h2 className="text-xl font-semibold mb-4 text-gray-800">Add Department</h2>

          <form onSubmit={handleSave} className="space-y-4">

            <input
              name="name"
              placeholder="Department Name"
              className="w-full px-4 py-2 border rounded-xl shadow-sm hover:cursor-pointer"
              onChange={handleChange}
            />

            <input
              name="description"
              placeholder="Description"
              className="w-full px-4 py-2 border rounded-xl shadow-sm hover:cursor-pointer"
              onChange={handleChange}
            />

            <label className="flex items-center gap-2 text-gray-700 hover:cursor-pointer">
              <input type="checkbox" name="status" onChange={handleChange} />
              Active
            </label>

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                className="px-4 py-2 border rounded-lg hover:bg-gray-100 hover:cursor-pointer"
                onClick={() => setIsModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 hover:cursor-pointer"
              >
                Submit
              </button>
            </div>

          </form>
        </div>
      </div>
    )}

    {/* EDIT MODAL */}
    {EditModal && (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gray-100 p-6 rounded-2xl w-[420px] shadow-xl border border-gray-200 relative">

          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:cursor-pointer"
            onClick={() => setEditModal(false)}
          >
            ✖
          </button>

          <h2 className="text-xl font-semibold mb-4 text-gray-800">Edit Department</h2>

          <form onSubmit={handleEdit} className="space-y-4">

            <input
              disabled
              value={editForm.department_id}
              className="w-full px-4 py-2 rounded-xl shadow-sm bg-gray-100"
            />

            <input
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-4 py-2 rounded-xl shadow-sm hover:cursor-pointer"
            />

            <input
              value={editForm.description}
              onChange={(e) =>
                setEditForm({ ...editForm, description: e.target.value })
              }
              className="w-full px-4 py-2 rounded-xl shadow-sm hover:cursor-pointer"
            />

            <label className="flex items-center gap-2 text-gray-700 hover:cursor-pointer">
              <input
                type="checkbox"
                checked={editForm.status}
                onChange={(e) =>
                  setEditForm({ ...editForm, status: e.target.checked })
                }
              />
              Active
            </label>

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                className="px-4 py-2 border rounded-lg hover:bg-gray-100 hover:cursor-pointer"
                onClick={() => setEditModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:cursor-pointer"
              >
                Submit
              </button>
            </div>

          </form>

        </div>
      </div>
    )}

  </div>
);


}

export default Departments
