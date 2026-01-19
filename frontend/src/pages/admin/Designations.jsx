import React, { useEffect, useState } from 'react'
import { FiEdit, FiTrash, FiSearch, FiPlus } from "react-icons/fi";
import toast from 'react-hot-toast';
import api from '../../utils/RoutingApi';
import ExportToExcel from '../../components/admin/ExportToExcel';


const Designations = () => {
    const [designations , setdesignations ] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [isModal , setIsModal] = useState(false);
    const [EditModal , setEditModal] = useState(false);
    const [form , setForm] = useState({
        name:"",
        department_id:"",
        status:"",
    })
    const [searchTerm,setSearchTerm] = useState("")
    const [statusFilter,setStatusFilter] = useState("all")

    const filtereddesignations = designations.filter((item)=>{
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.id).includes(searchTerm) || String(item.department_id).includes(searchTerm) || item.status.toLowerCase().includes(searchTerm.toLowerCase())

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
            id:item.id,
            name:item.name,
            department_id:item.department_id,
            status: item.status === "ACTIVE"


        })
        setEditModal(true);
    }

    const [editForm, setEditForm] = useState({
        id:"",
        name:"",
        department_id:"",
        status:false
    })

    const fetchdesignations = async () => {
        try{
            const response = await api.get('/admins/designations')
            setdesignations(response.data);
        }catch(error){
            console.log("Error Fetching designations : ",error)
        }
    }

    const fetchDepartments = async () => {
  try {
    const response = await api.get("/admins/departments");
    setDepartments(response.data);
  } catch (error) {
    console.log("Error loading departments:", error);
  }
}

useEffect(()=>{
        fetchdesignations();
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
            await api.post('/admins/designations',{
                name:form.name,
                department_id:form.department_id,
                status: form.status ? "ACTIVE" : "INACTIVE"


            })
            setForm({
                name:"",
                department_id:"",
                status:false
            })
            toast.success('Designation Added Successfully!')
            setIsModal(false)
            fetchdesignations();
        }catch(err){
            console.log(err)
            toast.error('Failed to add department!')
        }
    }

    const handleEdit = async (e) => {
        e.preventDefault();
        try{
            await api.put(`/admins/designations/${editForm.id}`,{
                name: editForm.name,
                department_id: editForm.department_id,
                status: editForm.status ? "ACTIVE" : "INACTIVE"

            })
            setEditModal(false);
            fetchdesignations();
            toast.success('Designation Updated Successfully!')
        } catch (err){
            console.log(err)
            toast.error('Failed to save the edits!')
        }
    }

    const handleDelete = async (id) => {
        if(!window.confirm("Are you sure you want to delete this department?")) return;

        try{
            await api.delete(`/admins/designations/${id}`)
            toast.success('Designation Deleted Successfully!')
            fetchdesignations();
        }catch (err){
            console.log(err)
            toast.error('Error Deleting Department!')
        }

    }
//     const items_per_page = 10;
// const [currentPage, setCurrentPage] = useState(1);

// const totalPages = Math.max(
//   1,
//   Math.ceil(filtereddesignations.length / items_per_page)
// );

// useEffect(() => {
//   if (filtereddesignations.length === 0) {
//     setCurrentPage(1);
//   } else if (currentPage > totalPages) {
//     setCurrentPage(totalPages);
//   }
// }, [filtereddesignations.length, totalPages]);

// const startIndex = (currentPage - 1) * items_per_page;
// const endIndex = startIndex + items_per_page;
// const paginatedDesignations = filtereddesignations.slice(startIndex, endIndex);

 return (
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* PAGE TITLE */}
    <div className="mb-6 flex justify-between">
  <div>
      <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-800">
        Designations
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Manage all role designations inside your organization.
      </p>

  </div>
      <div className='mt-10 sm:block hidden'>
      <ExportToExcel
  apiUrl="/admins/designations/export"
  filename="Designations_Report"
  buttonText="Export to Excel"
/>
  </div>
    </div>

    <div className="mt-3 mb-3 flex justify-end sm:hidden block">
        <ExportToExcel
  apiUrl="/admins/designations/export"
  filename="Designations_Report"
  buttonText="Export to Excel"
/>
      </div>

    {/* SEARCH + FILTER + ADD */}
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

      {/* SEARCH */}
      <div className="relative w-full sm:max-w-sm">
        <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
        <input
          type="search"
          placeholder="Search designations..."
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
          <span className="hidden sm:inline">Add Designation</span>
        </button>
      </div>
    </div>

    {/* ================= MOBILE VIEW (CARDS) ================= */}
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {filtereddesignations.map((item) => (
        <div
          key={item.id}
          className="bg-white p-4 rounded-xl shadow border border-gray-200"
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-semibold text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500">
                {
                  departments.find(
                    (d) => d.department_id === item.department_id
                  )?.name || "-"
                }
              </p>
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
            <th className="p-3 text-left">ID</th>
            <th className="p-3 text-left">Designation</th>
            <th className="p-3 text-left">Department</th>
            <th className="p-3 text-center">Status</th>
            <th className="p-3 text-center">Employees</th>
            <th className="p-3 text-center">Created</th>
            <th className="p-3 text-center">Updated</th>
            <th className="p-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {filtereddesignations.length > 0 ? (
            filtereddesignations.map((item, index) => (
              <tr
                key={item.id}
                className={`${
                  index % 2 === 0 ? "bg-white" : "bg-gray-100"
                } hover:bg-gray-200 transition`}
              >
                <td className="p-3">{item.id}</td>
                <td className="p-3 font-medium">{item.name}</td>

                <td className="p-3">
                  {
                    departments.find(
                      (d) => d.department_id === item.department_id
                    )?.name || "-"
                  }
                </td>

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
                      onClick={() => handleDelete(item.id)}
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
              <td colSpan="8" className="p-6 text-center text-gray-500">
                No designations found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    {/* PAGINATION */}
    {/* {filtereddesignations.length > 0 && (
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

          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:cursor-pointer"
            onClick={() => setIsModal(false)}
          >
            ✖
          </button>

          <h2 className="text-xl font-semibold mb-4 text-gray-800">Add Designation</h2>

          <form onSubmit={handleSave} className="space-y-4">

            <input
              type="text"
              name="name"
              placeholder="Designation Name"
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl shadow-sm hover:cursor-pointer"
            />

            <select
              name="department_id"
              value={form.department_id}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl shadow-sm hover:cursor-pointer"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.department_id} value={dept.department_id}>
                  {dept.name}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-2 hover:cursor-pointer">
              <input type="checkbox" name="status" onChange={handleChange} />
              Active
            </label>

            <div className="flex justify-end gap-3 pt-2">

              <button
                type="button"
                className="px-4 py-2 border rounded-lg hover:bg-gray-100 hover:cursor-pointer"
                onClick={() => setIsModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-lg 
                           hover:bg-green-700 hover:cursor-pointer"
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

        <div className="bg-white p-6 rounded-2xl w-[420px] shadow-xl border border-gray-200 relative">

          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:cursor-pointer"
            onClick={() => setEditModal(false)}
          >
            ✖
          </button>

          <h2 className="text-xl font-semibold mb-4 text-gray-800">Edit Designation</h2>

          <form onSubmit={handleEdit} className="space-y-4">

            <input
              disabled
              value={editForm.id}
              className="w-full px-4 py-2 border rounded-xl bg-gray-100"
            />

            <input
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-4 py-2 border rounded-xl shadow-sm hover:cursor-pointer"
            />

            <select
              value={editForm.department_id}
              onChange={(e) =>
                setEditForm({ ...editForm, department_id: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-xl shadow-sm hover:cursor-pointer"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.department_id} value={dept.department_id}>
                  {dept.name}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-2 hover:cursor-pointer">
              <input
                type="checkbox"
                checked={editForm.status}
                onChange={(e) =>
                  setEditForm({ ...editForm, status: e.target.checked })
                }
              />
              Active
            </label>

            <div className="flex justify-end gap-3 pt-2">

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

export default Designations
