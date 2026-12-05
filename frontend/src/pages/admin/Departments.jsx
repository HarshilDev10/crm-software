import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit, FiTrash2, FiSearch, FiPlus } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ExportToExcel from "../../components/admin/ExportToExcel";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", active: true });
  const [errors, setErrors] = useState({});

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/admins/departments");
      setDepartments(res.data || []);
    } catch {
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ name: "", description: "", active: true });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingId(dept.department_id);
    setForm({
      name: dept.name || "",
      description: dept.description || "",
      active: dept.status === "ACTIVE",
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Department name is required";
    else if (form.name.trim().length < 3) nextErrors.name = "Minimum 3 characters required";
    if (!form.description.trim()) nextErrors.description = "Description is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.active ? "ACTIVE" : "INACTIVE",
    };

    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/admins/departments/${editingId}`, payload);
        toast.success("Department updated successfully!");
      } else {
        await api.post("/admins/departments", payload);
        toast.success("Department added successfully!");
      }
      setModalOpen(false);
      fetchDepartments();
    } catch {
      toast.error("Failed to save department");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (departmentId) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try {
      await api.delete(`/admins/departments/${departmentId}`);
      toast.success("Department deleted successfully!");
      fetchDepartments();
    } catch {
      toast.error("Failed to delete department");
    }
  };

  const filteredDepartments = departments.filter((dept) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (dept.name || "").toLowerCase().includes(query) ||
      (dept.description || "").toLowerCase().includes(query);
    const matchesStatus =
      statusFilter === "all" || dept.status === statusFilter.toUpperCase();
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <LoadingSpinner label="Loading departments..." />;
  }

  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle="Create and organize company departments."
        actions={
          <>
            <ExportToExcel
              apiUrl="/admins/departments/export"
              filename="Departments_Report"
              buttonText="Export"
            />
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <FiPlus size={18} /> Add Department
            </button>
          </>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search departments..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {filteredDepartments.length === 0 ? (
        <EmptyState title="No departments found" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filteredDepartments.map((dept) => (
              <div key={dept.department_id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">{dept.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{dept.description}</p>
                  </div>
                  <Badge>{dept.status}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <span>{dept.employee_count || 0} Employees</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(dept)}
                      className="px-3 py-1 rounded-lg bg-blue-50 text-blue-600 font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(dept.department_id)}
                      className="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Department</th>
                    <th className="p-4">Description</th>
                    <th className="p-4 text-center">Employees</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4">Created</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDepartments.map((dept) => (
                    <tr key={dept.department_id} className="hover:bg-slate-50/70">
                      <td className="p-4 font-semibold text-slate-800">{dept.name}</td>
                      <td className="p-4 text-slate-600 max-w-xs truncate">{dept.description}</td>
                      <td className="p-4 text-center font-semibold text-slate-700">
                        {dept.employee_count || 0}
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{dept.status}</Badge>
                      </td>
                      <td className="p-4 text-slate-500">{formatDate(dept.created_at)}</td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(dept)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(dept.department_id)}
                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Department" : "Add Department"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Department Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description}</p>}
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Active Department
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : editingId ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Departments;
