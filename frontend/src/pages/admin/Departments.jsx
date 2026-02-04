import React, { useEffect, useState } from 'react';
import { FiEdit, FiTrash, FiSearch, FiPlus, FiBriefcase, FiUsers, FiCalendar, FiX, FiCheckCircle, FiXCircle } from "react-icons/fi";
import toast from 'react-hot-toast';
import api from '../../utils/RoutingApi';
import ExportToExcel from '../../components/admin/ExportToExcel';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [isModal, setIsModal] = useState(false);
  const [EditModal, setEditModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", status: false })
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [editForm, setEditForm] = useState({ department_id: "", name: "", description: "", status: false })
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});


  const fetchDepartments = async () => {
    try { const response = await api.get('/admins/departments'); setDepartments(response.data); } catch (error) { console.log("Error Fetching Departments : ", error) }
  }
  useEffect(() => { fetchDepartments(); }, [])

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", });
  };

  const handleChange = (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;

    const updatedForm = { ...form, [e.target.name]: value };

    setForm(updatedForm);

    setErrors(validateForm(updatedForm));
  };


  const validateForm = (values) => {
    let newErrors = {};

    if (!values.name.trim()) {
      newErrors.name = "Department name is required.";
    } else if (values.name.length < 3) {
      newErrors.name = "Minimum 3 characters required.";
    }

    if (!values.description.trim()) {
      newErrors.description = "Description is required.";
    }
    return newErrors;
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };



  const handleSave = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    setTouched({ name: true, description: true });

    // ✅ Stop if errors exist
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix form errors!");
      return;
    }

    try {
      await api.post("/admins/departments", {
        name: form.name,
        description: form.description,
        status: form.status ? "ACTIVE" : "INACTIVE",
      });

      setForm({ name: "", description: "", status: false });
      setErrors({});
      setTouched({});
      toast.success("Department Added Successfully!");
      setIsModal(false);
      fetchDepartments();
    } catch (err) {
      console.log(err);
      toast.error("Failed to add department!");
    }
  };


  const openEditModal = (item) => {
    setEditForm({ department_id: item.department_id, name: item.name, description: item.description, status: item.status === "ACTIVE" })
    setEditModal(true);
  }

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admins/departments/${editForm.department_id}`, {
        name: editForm.name, description: editForm.description, status: editForm.status ? "ACTIVE" : "INACTIVE"
      })
      setEditModal(false); fetchDepartments(); toast.success('Department Updated Successfully!');
    } catch (err) { console.log(err); toast.error('Failed to save the edits!'); }
  }

  const handleDelete = async (department_id) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try { await api.delete(`/admins/departments/${department_id}`); toast.success('Department Deleted Successfully!'); fetchDepartments(); }
    catch (err) { console.log(err); toast.error('Error Deleting Department!'); }
  }

  const filteredDepartments = departments.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.description?.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.department_id).includes(searchTerm) || item.status.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" ? true : statusFilter === "active" ? item.status === "ACTIVE" : item.status === "INACTIVE";
    return matchesSearch && matchesStatus
  })

  return (
    <div className="w-full h-full animate-fadeIn">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Departments</h1>
          <p className="text-slate-500 mt-1 font-medium">Create and manage organization departments.</p>
        </div>

        {/* MOBILE EXPORT BUTTON */}
        <div className="mb-2 mt-4 flex justify-end sm:hidden">
          <ExportToExcel apiUrl="/admins/departments/export" filename="Departments_Report" buttonText="Export" />
        </div>

        {/* SEARCH & ACTIONS */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4 md:mt-0 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search departments..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>


          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button onClick={() => setIsModal(true)} className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 font-bold">
              <FiPlus size={18} /> <span className="hidden sm:inline">Add Dept</span> <span className="sm:hidden">Add</span>
            </button>
            <div className="hidden sm:block">
              <ExportToExcel apiUrl="/admins/departments/export" filename="Departments_Report" buttonText="Export" />
            </div>
          </div>
        </div>
      </div>




      {/* ================= MOBILE VIEW (CARDS) ================= */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filteredDepartments.map((item, index) => (
          <div key={item.department_id} className="glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp" style={{ animationDelay: `${index * 0.05}s` }}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <FiBriefcase size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{item.name}</h3>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-500 mb-4">{item.description}</p>

            <div className="flex justify-between items-center text-sm text-slate-500 border-t border-slate-50 pt-3">
              <span className="flex items-center gap-1 font-medium bg-slate-50 px-2 py-1 rounded-lg"><FiUsers size={14} className="text-slate-400" /> {item.employee_count} Employees</span>
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={() => openEditModal(item)} className="flex-1 py-2 rounded-lg bg-indigo-50 text-indigo-600 font-medium hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2">
                <FiEdit /> Edit
              </button>
              <button onClick={() => handleDelete(item.department_id)} className="flex-1 py-2 rounded-lg bg-rose-50 text-rose-600 font-medium hover:bg-rose-100 transition-colors flex items-center justify-center gap-2">
                <FiTrash /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP VIEW (TABLE) ================= */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-sm">ID</th>
              <th className="p-4 font-semibold text-sm">Department</th>
              <th className="p-4 font-semibold text-sm">Description</th>
              <th className="p-4 font-semibold text-sm text-center">Status</th>
              <th className="p-4 font-semibold text-sm text-center">Employees</th>
              <th className="p-4 font-semibold text-sm text-center">Created</th>
              <th className="p-4 font-semibold text-sm text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredDepartments.map((item, index) => (
              <tr key={item.department_id} className="hover:bg-blue-50/40 transition-colors">
                <td className="p-4 text-slate-500 font-mono text-xs">#{item.department_id}</td>
                <td className="p-4 font-medium text-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs">
                      <FiBriefcase />
                    </div>
                    {item.name}
                  </div>
                </td>
                <td className="p-4 text-slate-600 text-sm max-w-xs truncate" title={item.description}>{item.description}</td>
                <td className="p-4 text-center">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {item.status === 'ACTIVE' ? <FiCheckCircle className="mr-1" /> : <FiXCircle className="mr-1" />}
                    {item.status}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">
                    <FiUsers className="mr-1.5" /> {item.employee_count}
                  </span>
                </td>
                <td className="p-4 text-center text-slate-500 text-sm font-mono">{formatDate(item.created_at)}</td>
                <td className="p-4 flex justify-center gap-3">
                  <button onClick={() => openEditModal(item)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <FiEdit size={18} />
                  </button>
                  <button onClick={() => handleDelete(item.department_id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                    <FiTrash size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredDepartments.length === 0 && (
              <tr><td colSpan="7" className="p-8 text-center text-slate-400 italic">No departments found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD MODAL */}
      {isModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Add Department</h2>
              <button onClick={() => setIsModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Department Name</label>
                <input
                  name="name"
                  value={form.name}
                  placeholder="E.g. Engineering"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border 
  ${touched.name && errors.name
                      ? "border-red-500"
                      : "border-slate-200"
                    }
  focus:ring-2 focus:ring-blue-100 outline-none`}
                />

                {touched.name && errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <input
                  name="description"
                  value={form.description}
                  placeholder="Short description..."
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border 
  ${touched.description && errors.description
                      ? "border-red-500"
                      : "border-slate-200"
                    }
  focus:ring-2 focus:ring-blue-100 outline-none`}
                />

                {touched.description && errors.description && (
                  <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                )}
              </div>
              <div>
                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                  <input type="checkbox" name="status" onChange={handleChange} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300" />
                  <span className="font-bold text-slate-700">Set as Active</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors" onClick={() => setIsModal(false)}>Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">Create Department</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {EditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Edit Department</h2>
              <button onClick={() => setEditModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleEdit} className="p-4 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Department ID</label>
                <input disabled value={editForm.department_id} className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-mono" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Department Name</label>
                <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none" required />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <input value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none" />
              </div>
              <div>
                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                  <input type="checkbox" checked={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.checked })} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300" />
                  <span className="font-bold text-slate-700">Set as Active</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors" onClick={() => setEditModal(false)}>Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Departments
