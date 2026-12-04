<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit, FiTrash2, FiSearch, FiPlus, FiMail } from "react-icons/fi";
import api from "../../utils/RoutingApi";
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
  return `${import.meta.env.VITE_BACKEND_URL}${image}`;
}

=======
import React, { useEffect, useState } from "react";
import Badge from "../../components/ui/Badge";
import { FiEdit, FiTrash, FiSearch, FiPlus, FiUser, FiMail, FiCalendar, FiBriefcase, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import ExportToExcel from "../../components/admin/ExportToExcel";

>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
<<<<<<< HEAD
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

=======
  const [filteredDesignations, setFilteredDesignations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department_id: "",
    designation_id: "",
    gender: "",
    image: null,
  });
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      password: "",
      department_id: "",
      designation_id: "",
      gender: "",
      image: null,
    });
    setErrors({});
    setFilteredDesignations([]);
    setEditingId(null);
  };

  const fetchUsers = async () => { const res = await api.get("/users"); setUsers(res.data || []); };
  const fetchDepartments = async () => { const res = await api.get("/admins/departments"); setDepartments(res.data || []); };
  const fetchDesignations = async () => { const res = await api.get("/admins/designations"); setDesignations(res.data || []); };

  useEffect(() => { fetchUsers(); fetchDepartments(); fetchDesignations(); }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image") {
      setForm((prev) => ({ ...prev, image: files[0] }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };


  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.gender) newErrors.gender = "Gender is required";
    if (!form.department_id) newErrors.department_id = "Department is required";
    if (!form.designation_id) newErrors.designation_id = "Designation is required";

    if (addModal) {
      if (!form.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(form.email)) {
        newErrors.email = "Invalid email format";
      }
      if (!form.password) {
        newErrors.password = "Password is required";
      } else if (form.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const openAddModal = () => { resetForm(); setAddModal(true); };

>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
<<<<<<< HEAD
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

=======
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("password", form.password);
      formData.append("department", form.department_id);
      formData.append("designation", form.designation_id);
      formData.append("gender", form.gender);

      if (form.image) {
        formData.append("image", form.image);
      }

      await api.post("/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("User added successfully!");
      setAddModal(false);
      resetForm();
      fetchUsers();

    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add user");
    }
  };


  const openEditModal = (user) => {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email || "",
      password: "",
      department_id: user.department,
      designation_id: user.designation,
      gender: user.gender,
      image: null,
    });

    setEditModal(true);
    setErrors({});
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("department", form.department_id);
      formData.append("designation", form.designation_id);
      formData.append("gender", form.gender);

      if (form.image) {
        formData.append("image", form.image);
      }

      await api.put(`/users/${editingId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("User updated successfully!");
      setEditModal(false);
      fetchUsers();

    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update user");
    }
  };


  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted successfully"); fetchUsers();
    } catch (err) { toast.error("Failed to delete user"); }
  };

  const filteredUsers = users.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  useEffect(() => {
    if (!form.department_id) return;
    setFilteredDesignations(designations.filter((d) => d.department_id === Number(form.department_id)));
  }, [form.department_id, designations]);

  return (
    <div className="w-full h-full animate-fadeIn">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Users</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage system users and assignments.</p>
        </div>
        {/* SEARCH & ACTIONS */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4 md:mt-0 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={openAddModal} className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 font-bold">
              <FiPlus size={18} /> Add User
            </button>
            <div className="hidden sm:block">
              <ExportToExcel apiUrl={`${import.meta.env.VITE_BACKEND_URL}/users`} filename="Users_Report" buttonText="Export" />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE CARD VIEW */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {filteredUsers.map((item, index) => (
          <div key={item.id} className="glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp" style={{ animationDelay: `${index * 0.05}s` }}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg overflow-hidden border border-slate-200">
                  {(() => {
                    if (!item.image) return item.name.charAt(0);
                    let imageUrl = null;
                    try {
                      const parsed = JSON.parse(item.image);
                      imageUrl = parsed.url;
                    } catch (e) {
                      imageUrl = item.image.startsWith('http') ? item.image : `${import.meta.env.VITE_BACKEND_URL}${item.image}`;
                    }
                    return <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" />;
                  })()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{item.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><FiMail size={10} /> {item.email}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-lg text-xs font-bold uppercase ${item.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                {item.role}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm text-slate-500 border-t border-slate-50 pt-3 mt-3">
              <span className="flex items-center gap-1"><FiCalendar size={14} /> {formatDate(item.created_at)}</span>
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={() => openEditModal(item)} className="flex-1 py-2 rounded-lg bg-blue-50 text-blue-600 font-medium hover:bg-blue-100 transition-colors flex items-center justify-center gap-2">
                <FiEdit /> Edit
              </button>
              <button onClick={() => handleDelete(item.id)} className="flex-1 py-2 rounded-lg bg-rose-50 text-rose-600 font-medium hover:bg-rose-100 transition-colors flex items-center justify-center gap-2">
                <FiTrash /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-sm">User</th>
              <th className="p-4 font-semibold text-sm">Email</th>
              <th className="p-4 font-semibold text-sm">Role</th>
              <th className="p-4 font-semibold text-sm">Registered</th>
              <th className="p-4 font-semibold text-sm text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((item, index) => (
              <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200 overflow-hidden">
                      {(() => {
                        if (!item.image) return item.name.charAt(0);
                        let imageUrl = null;
                        try {
                          const parsed = JSON.parse(item.image);
                          imageUrl = parsed.url;
                        } catch (e) {
                          imageUrl = item.image.startsWith('http') ? item.image : `${import.meta.env.VITE_BACKEND_URL}${item.image}`;
                        }
                        return <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" />;
                      })()}
                    </div>
                    <span className="font-medium text-slate-800">{item.name}</span>
                  </div>
                </td>
                <td className="p-4 text-slate-600">{item.email}</td>
                <td className="p-4 ">
                  <span className={`px-2.5 py-1 rounded-full text-xs capitalize font-semibold ${item.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {item.role}
                  </span>
                </td>
                <td className="p-4 text-slate-500 text-sm font-mono">{formatDate(item.created_at)}</td>
                <td className="p-4 flex justify-center gap-3">
                  <button onClick={() => openEditModal(item)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <FiEdit size={18} />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                    <FiTrash size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr><td colSpan="5" className="p-8 text-center text-slate-400 italic">No users found.</td></tr>
            )}
          </tbody>
        </table>
      </div>


      {/* MODALS */}
      {(addModal || editModal) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">{addModal ? "Add New User" : "Edit User"}</h2>
              <button onClick={() => { setAddModal(false); setEditModal(false); }} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={addModal ? handleSubmit : handleUpdate} className="p-4 sm:p-6 space-y-4 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Profile Image
                </label>

                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                />

                {/* Preview file name */}
                {form.image && (
                  <p className="text-[10px] mt-1 text-green-600 font-bold">
                    Selected: {form.image.name}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                <input type="text" name='name' value={form.name} onChange={handleChange} placeholder="Enter full name" className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.name ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`} />
                {errors.name && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.name}</p>}
              </div>
              {addModal && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Email</label>
                    <input type="email" name='email' value={form.email} onChange={handleChange} placeholder="Enter email" className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.email ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`} />
                    {errors.email && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                    <input type="password" name='password' value={form.password} onChange={handleChange} placeholder="Enter password" className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.password ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`} />
                    {errors.password && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.password}</p>}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                  <select name="department_id" value={form.department_id} onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm(prev => ({ ...prev, department_id: val, designation_id: "" }));
                    if (errors.department_id) setErrors(prev => ({ ...prev, department_id: "" }));
                  }} className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.department_id ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`}>
                    <option value="">Select Dept</option>
                    {departments.map((item) => <option key={item.department_id} value={item.department_id}>{item.name}</option>)}
                  </select>
                  {errors.department_id && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.department_id}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Designation</label>
                  <select name="designation_id" value={form.designation_id} onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm(prev => ({ ...prev, designation_id: val }));
                    if (errors.designation_id) setErrors(prev => ({ ...prev, designation_id: "" }));
                  }} disabled={!form.department_id} className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.designation_id ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`}>
                    <option value="">Select Role</option>
                    {filteredDesignations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  {errors.designation_id && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.designation_id}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Gender</label>
                <select name='gender' value={form.gender} onChange={handleChange} className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.gender ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`}>
                  <option value="">Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.gender && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.gender}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setAddModal(false); setEditModal(false); }} className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">{addModal ? "Create User" : "Update User"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
export default Users;
