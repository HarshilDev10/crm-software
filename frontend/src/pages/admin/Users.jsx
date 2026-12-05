import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit, FiTrash2, FiSearch, FiPlus, FiMail } from "react-icons/fi";
import api, { getBackendUrl } from "../../utils/RoutingApi";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ExportToExcel from "../../components/admin/ExportToExcel";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  department_id: "",
  designation_id: "",
  gender: "",
  image: null,
};

function getAvatarUrl(image) {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `${getBackendUrl()}${image}`;
}

const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, deptRes, desigRes] = await Promise.all([
        api.get("/users"),
        api.get("/admins/departments"),
        api.get("/admins/designations"),
      ]);
      setUsers(usersRes.data || []);
      setDepartments(deptRes.data || []);
      setDesignations(desigRes.data || []);
    } catch {
      toast.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredDesignations = designations.filter(
    (d) => d.department_id === Number(form.department_id)
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (employee) => {
    setEditingId(employee.id);
    setForm({
      name: employee.name || "",
      email: employee.email || "",
      password: "",
      department_id: employee.department || "",
      designation_id: employee.designation || "",
      gender: employee.gender || "",
      image: null,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm((prev) => ({ ...prev, image: files?.[0] || null }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "department_id" ? { designation_id: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required";
    if (!form.gender) nextErrors.gender = "Gender is required";
    if (!form.department_id) nextErrors.department_id = "Department is required";
    if (!form.designation_id) nextErrors.designation_id = "Designation is required";

    if (!editingId) {
      if (!form.email.trim()) nextErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(form.email)) nextErrors.email = "Invalid email format";
      if (!form.password) nextErrors.password = "Password is required";
      else if (form.password.length < 6) nextErrors.password = "Minimum 6 characters required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("department", form.department_id);
      formData.append("designation", form.designation_id);
      formData.append("gender", form.gender);
      if (form.image) formData.append("image", form.image);

      if (editingId) {
        await api.put(`/users/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Employee updated successfully!");
      } else {
        formData.append("email", form.email.trim().toLowerCase());
        formData.append("password", form.password.trim());
        await api.post("/users/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Employee added successfully!");
      }

      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save employee");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("Employee deleted successfully");
      fetchAll();
    } catch {
      toast.error("Failed to delete employee");
    }
  };

  const filteredUsers = users.filter((employee) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (employee.name || "").toLowerCase().includes(query) ||
      (employee.email || "").toLowerCase().includes(query);
    const matchesDepartment =
      departmentFilter === "all" || String(employee.department) === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  if (loading) {
    return <LoadingSpinner label="Loading employees..." />;
  }

  return (
    <div>
      <PageHeader
        title="Employees & Users"
        subtitle="Manage employee profiles, departments, and job designations."
        actions={
          <>
            <ExportToExcel apiUrl="/admin/users" filename="Employees_Report" buttonText="Export" />
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-colors"
            >
              <FiPlus size={18} /> Add Employee
            </button>
          </>
        }
      />

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
        </div>

        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
        >
          <option value="all">All Departments</option>
          {departments.map((dept) => (
            <option key={dept.department_id} value={String(dept.department_id)}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      {filteredUsers.length === 0 ? (
        <EmptyState title="No employees found" description="Try adjusting your search or add a new employee." />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filteredUsers.map((employee) => {
              const avatar = getAvatarUrl(employee.image);
              return (
                <div key={employee.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center overflow-hidden border border-blue-100 shrink-0">
                        {avatar ? (
                          <img src={avatar} alt={employee.name} className="w-full h-full object-cover" />
                        ) : (
                          employee.name?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 truncate">{employee.name}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                          <FiMail size={12} /> {employee.email}
                        </p>
                      </div>
                    </div>
                    <Badge>{employee.role}</Badge>
                  </div>

                  <div className="text-xs text-slate-600 grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Department</span>
                      <span className="font-medium">{employee.department_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Designation</span>
                      <span className="font-medium">{employee.designation_name || "—"}</span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openEditModal(employee)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <FiEdit size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(employee.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <FiTrash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Employee</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Designation</th>
                    <th className="p-4">Gender</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((employee) => {
                    const avatar = getAvatarUrl(employee.image);
                    return (
                      <tr key={employee.id} className="hover:bg-slate-50/70">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center overflow-hidden border border-blue-100 shrink-0">
                              {avatar ? (
                                <img src={avatar} alt={employee.name} className="w-full h-full object-cover" />
                              ) : (
                                employee.name?.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-800">{employee.name}</div>
                              <div className="text-xs text-slate-500">{employee.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-slate-700">{employee.department_name || "—"}</td>
                        <td className="p-4 text-slate-700">{employee.designation_name || "—"}</td>
                        <td className="p-4 text-slate-600 capitalize">
                          {employee.gender ? employee.gender.toLowerCase() : "—"}
                        </td>
                        <td className="p-4 text-slate-500">{formatDate(employee.created_at)}</td>
                        <td className="p-4">
                          <div className="flex justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(employee)}
                              className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Edit employee"
                            >
                              <FiEdit size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(employee.id)}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete employee"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Employee" : "Add New Employee"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          {!editingId && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Department</label>
              <select
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.department_id} value={d.department_id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {errors.department_id && <p className="text-xs text-rose-600 mt-1">{errors.department_id}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Designation</label>
              <select
                name="designation_id"
                value={form.designation_id}
                onChange={handleChange}
                disabled={!form.department_id}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none disabled:opacity-60"
              >
                <option value="">Select Designation</option>
                {filteredDesignations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {errors.designation_id && <p className="text-xs text-rose-600 mt-1">{errors.designation_id}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Gender</label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            >
              <option value="">Select Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
            {errors.gender && <p className="text-xs text-rose-600 mt-1">{errors.gender}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Profile Photo (Optional)
            </label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : editingId ? "Update Employee" : "Add Employee"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Users;
