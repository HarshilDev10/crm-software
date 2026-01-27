import React, { useEffect, useState } from 'react'
import { FiEdit, FiTrash, FiSearch, FiPlus } from "react-icons/fi";
import toast from 'react-hot-toast';
import api from '../../utils/RoutingApi';
import ExportToExcel from '../../components/admin/ExportToExcel';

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

//     const items_per_page = 10;
// const [currentPage, setCurrentPage] = useState(1);

// const totalPages = Math.max(
//   1,
//   Math.ceil(filteredDepartments.length / items_per_page)
// );

// useEffect(() => {
//   if (filteredDepartments.length === 0) {
//     setCurrentPage(1);
//   } else if (currentPage > totalPages) {
//     setCurrentPage(totalPages);
//   }
// }, [filteredDepartments.length, totalPages]);

// const startIndex = (currentPage - 1) * items_per_page;
// const endIndex = startIndex + items_per_page;
// const paginatedDepartments = filteredDepartments.slice(startIndex, endIndex);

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
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* PAGE TITLE */}
    <div className="mb-6 flex justify-between">
      <div>
      <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-800">
        Departments
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Create, edit and manage organization departments.
      </p>
      </div>

      <div className="mt-8 flex justify-end sm:block hidden">
        <ExportToExcel
  apiUrl="/admins/departments/export"
  filename="Departments_Report"
  buttonText="Export Departments"
/>
      </div>
    </div>

    <div className="mt-3 mb-3 flex justify-end sm:hidden block">
        <ExportToExcel
  apiUrl="/admins/departments/export"
  filename="Departments_Report"
  buttonText="Export Departments"
/>
      </div>

    {/* SEARCH + FILTER + ADD */}
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

      {/* SEARCH */}
      <div className="relative w-full sm:max-w-sm">
        <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
        <input
          type="search"
          placeholder="Search departments..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-md focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap gap-3 justify-between">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-xl bg-white shadow-md"
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={() => setIsModal(true)}
          className="px-4 py-2 rounded-xl bg-blue-100 text-blue-700 shadow
                     hover:bg-blue-700 hover:text-white flex items-center gap-2"
        >
          <FiPlus size={18} />
          <span className="hidden sm:inline">Add Department</span>
        </button>
      </div>
    </div>

    {/* ================= MOBILE VIEW (CARDS) ================= */}
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {filteredDepartments.map((item) => (
        <div
          key={item.department_id}
          className="bg-white p-4 rounded-xl shadow border border-gray-200"
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-semibold text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>

            <span
              className={`px-2 py-1 text-xs rounded-full font-medium ${
                item.status === "ACTIVE"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {item.status}
            </span>
          </div>

          <div className="flex justify-between items-center text-sm text-gray-600 mt-3">
            <span>
              Employees:{" "}
              <strong className="text-gray-800">
                {item.employee_count}
              </strong>
            </span>

            <span>{formatDate(item.created_at)}</span>
          </div>

          <div className="flex justify-end gap-4 mt-4">
            <button
              onClick={() => openEditModal(item)}
              className="text-blue-600"
            >
              <FiEdit size={18} />
            </button>

            <button
              onClick={() => handleDelete(item.department_id)}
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
            <th className="p-3 text-left">ID</th>
            <th className="p-3 text-left">Department</th>
            <th className="p-3 text-left">Description</th>
            <th className="p-3 text-center">Status</th>
            <th className="p-3 text-center">Employees</th>
            <th className="p-3 text-center">Created</th>
            <th className="p-3 text-center">Updated</th>
            <th className="p-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredDepartments.length > 0 ? (
            filteredDepartments.map((item, index) => (
              <tr
                key={item.department_id}
                className={`${index % 2 === 0 ? "bg-white" : "bg-gray-100"} hover:bg-gray-200`}
              >
                <td className="p-3">{item.department_id}</td>
                <td className="p-3 font-medium">{item.name}</td>
                <td className="p-3">{item.description}</td>

                <td className="p-3 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>

                <td className="p-3 text-center">
                  <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-semibold">
                    {item.employee_count}
                  </span>
                </td>

                <td className="p-3 text-center">
                  {formatDate(item.created_at)}
                </td>

                <td className="p-3 text-center">
                  {formatDate(item.updated_at)}
                </td>

                <td className="p-3">
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => openEditModal(item)}
                      className="text-blue-600"
                    >
                      <FiEdit size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(item.department_id)}
                      className="text-red-600"
                    >
                      <FiTrash size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className="text-center py-6 text-gray-500">
                No departments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    {/* PAGINATION */}
    {/* {filteredDepartments.length > 0 && (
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
    )} */}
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
              className="w-full px-4 py-2 rounded-xl shadow-sm hover:cursor-pointer"
              onChange={handleChange}
            />

            <input
              name="description"
              placeholder="Description"
              className="w-full px-4 py-2 rounded-xl shadow-sm hover:cursor-pointer"
              onChange={handleChange}
            />

            <label className="flex items-center gap-2 text-gray-700 hover:cursor-pointer">
              <input type="checkbox" name="status" onChange={handleChange} />
              Active
            </label>

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                className="px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-100 hover:cursor-pointer"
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
