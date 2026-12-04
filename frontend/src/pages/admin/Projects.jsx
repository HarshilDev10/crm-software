<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiDownload,
  FiEdit,
  FiEye,
  FiPaperclip,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUserPlus,
  FiX,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate, toInputDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

function parseAttachments(attachments) {
  if (!attachments) return [];
  if (Array.isArray(attachments)) return attachments;
  try {
    const parsed = JSON.parse(attachments);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const EMPTY_PROJECT = {
  project_name: "",
  company_name: "",
  due_date: "",
  email: "",
  phone: "",
  description: "",
  source: "",
  assigned_to: "",
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [errors, setErrors] = useState({});

  const [viewProject, setViewProject] = useState(null);
  const [assignModal, setAssignModal] = useState(false);
  const [assignProject, setAssignProject] = useState(null);
  const [assignedUserId, setAssignedUserId] = useState("");

  const fetchProjects = useCallback(async () => {
    try {
      const response = await api.get("/admin/projects");
      setProjects(response.data || []);
    } catch {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data || []))
      .catch(() => setUsers([]));
  }, [fetchProjects]);

  useSocket("project:created", fetchProjects);
  useSocket("project:updated", fetchProjects);
  useSocket("project:deleted", fetchProjects);
  useSocket("project:assigned", fetchProjects);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setExistingAttachments([]);
    setSelectedFiles([]);
    setErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (project) => {
    const cleanPhone = project.phone?.startsWith("+91")
      ? project.phone.slice(3)
      : project.phone || "";
    setEditingId(project.project_id);
    setForm({
      project_name: project.project_name || "",
      company_name: project.company_name || "",
      due_date: toInputDate(project.due_date),
      email: project.email || "",
      phone: cleanPhone,
      description: project.description || "",
      source: project.source || "",
      assigned_to: project.assigned_to || "",
    });
    setExistingAttachments(parseAttachments(project.attachments));
    setSelectedFiles([]);
    setErrors({});
    setFormModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.project_name.trim()) nextErrors.project_name = "Project name is required";
    if (!form.company_name.trim()) nextErrors.company_name = "Company name is required";
    if (!form.due_date) nextErrors.due_date = "Due date is required";
    if (!form.email.trim()) nextErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Invalid email format";
    }
    if (!form.phone.trim()) nextErrors.phone = "Phone is required";
    else if (!/^[0-9]{10}$/.test(form.phone.replace(/\s/g, ""))) {
      nextErrors.phone = "Phone must be 10 digits";
    }
    if (!form.description.trim()) nextErrors.description = "Description is required";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("project_name", form.project_name.trim());
      formData.append("company_name", form.company_name.trim());
      formData.append("due_date", form.due_date);
      formData.append("email", form.email.trim());
      formData.append("phone", `+91${form.phone.replace(/\s/g, "")}`);
      formData.append("description", form.description.trim());
      formData.append("source", form.source || "");
      formData.append("assigned_to", form.assigned_to || "");
      if (editingId) {
        formData.append("existingAttachments", JSON.stringify(existingAttachments));
      }
      selectedFiles.forEach((file) => formData.append("attachments", file));

      if (editingId) {
        await api.put(`/admin/projects/edit/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Project updated successfully!");
      } else {
        await api.post("/admin/projects/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Project added successfully!");
      }

      setFormModalOpen(false);
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignedUserId || !assignProject) return;
    try {
      await api.put("/admin/projects/assign", {
        project_id: assignProject.project_id,
        user_id: Number(assignedUserId),
      });
      toast.success("Project assigned successfully!");
      setAssignModal(false);
      fetchProjects();
    } catch {
      toast.error("Failed to assign project");
    }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      await api.delete(`/admin/projects/${projectId}`);
      toast.success("Project deleted successfully!");
      fetchProjects();
    } catch {
      toast.error("Failed to delete project");
    }
  };

  const handleDownloadAll = (projectId) => {
    window.location.href = `${api.defaults.baseURL}/admin/projects/download-all/${projectId}`;
    toast.success("Generating ZIP archive...");
  };

  const filtered = projects.filter((p) => {
    const query = searchTerm.toLowerCase();
    return (
      (p.project_name || "").toLowerCase().includes(query) ||
      (p.company_name || "").toLowerCase().includes(query) ||
      (p.assigned_to_name || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading projects..." />;
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Create client projects, assign employees, and monitor completion."
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <FiPlus size={18} /> Add Project
          </button>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects, company, employee..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No projects found" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filtered.map((project) => (
              <div key={project.project_id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">{project.project_name}</h3>
                    <p className="text-xs text-slate-500">{project.company_name}</p>
                  </div>
                  <Badge>{project.status}</Badge>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    <span className="text-slate-400">Assigned:</span>{" "}
                    <span className="font-medium">{project.assigned_to_name || "Unassigned"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Due:</span> {formatDate(project.due_date)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setViewProject(project)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAssignProject(project);
                      setAssignedUserId(project.assigned_to || "");
                      setAssignModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold"
                  >
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project.project_id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Project</th>
                    <th className="p-4">Client Contact</th>
                    <th className="p-4">Assigned To</th>
                    <th className="p-4 text-center">Due Date</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((project) => (
                    <tr key={project.project_id} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{project.project_name}</div>
                        <div className="text-xs text-slate-500">{project.company_name}</div>
                      </td>
                      <td className="p-4 text-xs text-slate-600">
                        <div>{project.email || "—"}</div>
                        <div className="text-slate-400">{project.phone || "—"}</div>
                      </td>
                      <td className="p-4 text-slate-700">
                        {project.assigned_to_name || (
                          <span className="text-xs text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="p-4 text-center text-slate-600">
                        {formatDate(project.due_date)}
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{project.status}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewProject(project)}
                            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="View"
                          >
                            <FiEye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAssignProject(project);
                              setAssignedUserId(project.assigned_to || "");
                              setAssignModal(true);
                            }}
                            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            title="Assign"
                          >
                            <FiUserPlus size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(project)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(project.project_id)}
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

      {/* Add / Edit Project Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingId ? "Edit Project" : "Add New Project"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Project Name *
              </label>
              <input
                type="text"
                value={form.project_name}
                onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.project_name && (
                <p className="text-xs text-rose-600 mt-1">{errors.project_name}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Company Name *
              </label>
              <input
                type="text"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.company_name && (
                <p className="text-xs text-rose-600 mt-1">{errors.company_name}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Contact Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Contact Phone (10 digits) *
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Due Date *
              </label>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.due_date && <p className="text-xs text-rose-600 mt-1">{errors.due_date}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Assign Employee
              </label>
              <select
                value={form.assigned_to}
                onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
=======
import React, { useEffect, useState } from 'react';
import api from '../../utils/RoutingApi';
import { FiEdit, FiEye, FiSearch, FiBriefcase, FiCalendar, FiUser, FiX, FiCheckCircle, FiDelete, FiTrash, FiDownload, FiPaperclip } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [viewModal, setViewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [assignModal, setAssignModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [assignedUser, setAssignedUser] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editModal, setEditModal] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [editForm, setEditForm] = useState({
    project_name: "",
    company_name: "",
    due_date: "",
    email: "",
    phone: "",
    description: ""
  });

  const [addForm, setAddForm] = useState({
    project_name: "",
    company_name: "",
    due_date: "",
    email: "",
    phone: "",
    description: "",
    source: "",
    assigned_to: null,
  });

  const [selectedFiles, setSelectedFiles] = useState([]);

  const [addErrors, setAddErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});


  const fetchUsers = async () => {
    try { const res = await api.get('/admin/users'); setUsers(res.data); } catch (err) { console.log(err); toast.error('Failed to load users!'); }
  }

  useEffect(() => {
    fetchProjects();
    fetchUsers(); // Fetch users on mount for assignment dropdown
  }, []);

  const fetchProjects = async () => {
    try { const response = await api.get('/admin/projects'); setProjects(response.data); } catch (err) { console.log(err); }
  }

  const handleDownloadFile = (filePath) => {
    const downloadUrl = `${api.defaults.baseURL}/admin/projects/download?path=${encodeURIComponent(filePath)}`;
    window.location.href = downloadUrl;
  };


  // Download all files for a project as a ZIP
  const handleDownloadAllAsZIP = (projectId) => {
    if (!projectId) {
      toast.error('No project selected');
      return;
    }
    const downloadUrl = `${api.defaults.baseURL}/admin/projects/download-all/${projectId}`;
    window.location.href = downloadUrl;
    toast.success("Generating ZIP archive...");
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const handleAssign = async () => {
    if (!assignedUser) return;
    try {
      await api.put('/admin/projects/assign', { project_id: selectedProject.project_id, user_id: Number(assignedUser) })
      toast.success('Project Assigned Successfully!'); setAssignModal(false); setAssignedUser(""); fetchProjects();
    } catch (err) { console.error("Assign error:", err); toast.error("Failed to assign user!"); }
  }

  const validateAddForm = () => {
    const errors = {};

    if (!addForm.project_name.trim()) {
      errors.project_name = "Project name is required";
    }

    if (!addForm.company_name.trim()) {
      errors.company_name = "Company name is required";
    }

    if (!addForm.due_date) {
      errors.due_date = "Due date is required";
    }

    if (!addForm.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(addForm.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!addForm.phone.trim()) {
      errors.phone = "Contact number is required";
    } else if (!/^[0-9]{10}$/.test(addForm.phone.replace(/\s/g, ''))) {
      errors.phone = "Phone number must be exactly 10 digits";
    }

    if (!addForm.description.trim()) {
      errors.description = "Description is required";
    }

    setAddErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddProject = async (e) => {
    e.preventDefault();

    if (!validateAddForm()) {
      toast.error("Please fix the validation errors");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("project_name", addForm.project_name);
      formData.append("company_name", addForm.company_name);
      formData.append("due_date", addForm.due_date);
      formData.append("email", addForm.email);
      formData.append("phone", `+91${addForm.phone.replace(/\s/g, '')}`);
      formData.append("description", addForm.description);
      formData.append("source", addForm.source || "");
      if (addForm.assigned_to) formData.append("assigned_to", addForm.assigned_to);

      // Append files
      selectedFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      await api.post("/admin/projects/add", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-project-name": addForm.project_name
        }
      });

      toast.success("Project Added Successfully!");

      setAddModal(false);
      setAddErrors({});

      // Reset form
      setAddForm({
        project_name: "",
        company_name: "",
        due_date: "",
        email: "",
        phone: "",
        description: ""
      });
      setSelectedFiles([]); // Reset files

      fetchProjects();
    } catch (err) {
      console.log("ADD PROJECT ERROR:", err.response?.data || err.message);
      toast.error(err.response?.data?.error || "Failed to add project!");
    }
  };



  const validateEditForm = () => {
    const errors = {};

    if (!editForm.project_name.trim()) {
      errors.project_name = "Project name is required";
    }

    if (!editForm.company_name.trim()) {
      errors.company_name = "Company name is required";
    }

    if (!editForm.due_date) {
      errors.due_date = "Due date is required";
    }

    if (!editForm.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(editForm.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!editForm.phone.trim()) {
      errors.phone = "Contact number is required";
    } else if (!/^[0-9]{10}$/.test(editForm.phone.replace(/\s/g, ''))) {
      errors.phone = "Phone number must be exactly 10 digits";
    }

    if (!editForm.description.trim()) {
      errors.description = "Description is required";
    }

    setEditErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();

    if (!validateEditForm()) {
      toast.error("Please fix the validation errors");
      return;
    }

    try {
      const formattedDate = editForm.due_date.split('T')[0];
      const formData = new FormData();
      formData.append("project_name", editForm.project_name);
      formData.append("company_name", editForm.company_name);
      formData.append("due_date", formattedDate);
      formData.append("email", editForm.email);
      formData.append("phone", `+91${editForm.phone.replace(/\s/g, '')}`);
      formData.append("description", editForm.description);
      formData.append("source", editForm.source || "");
      formData.append("assigned_to", editForm.assigned_to || "");

      // Append new files
      selectedFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      await api.put(`/admin/projects/edit/${selectedProject.project_id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-project-name": editForm.project_name
        }
      });

      toast.success('Project Updated Successfully!');
      setEditModal(false);
      setEditErrors({});
      setSelectedFiles([]);
      fetchProjects();
    } catch (err) {
      console.error("Update error:", err);
      toast.error(err.response?.data?.error || "Failed to update project!");
    }
  };

  const handleDeleteProject = async (project) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the project "${project.project_name}"?\n\nThis action cannot be undone.`
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/projects/${project.project_id}`);
      toast.success('Project Deleted Successfully!');
      fetchProjects();
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Failed to delete project!");
    }
  };


  const openEditModal = (project) => {
    setSelectedProject(project);

    // Strip +91 prefix when loading phone number for editing
    const phoneWithoutPrefix = project.phone?.startsWith('+91')
      ? project.phone.substring(3)
      : project.phone || "";

    setEditForm({
      project_name: project.project_name || "",
      company_name: project.company_name || "",
      due_date: project.due_date?.split('T')[0] || "",
      email: project.email || "",
      phone: phoneWithoutPrefix,
      description: project.description || "",
      assigned_to: project.assigned_to || ""
    });
    setEditModal(true);
  };

  const filterProject = projects.filter((item) => {
    return String(item.project_id).includes(searchTerm) || item.project_name?.toLowerCase().includes(searchTerm.toLowerCase());
  });



  return (
    <div className="w-full h-full animate-fadeIn">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Projects
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">Manage and assign projects efficiently.</p>
        </div>
        {/* SEARCH */}
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm"
          />

        </div>
      </div>

      <div className='flex justify-end mb-6'>
        <button onClick={() => setAddModal(true)} className='p-2 bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md text-white rounded-lg'>+ Add Project</button>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {filterProject.map((item, index) => (
          <div key={item.project_id} className="glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp" style={{ animationDelay: `${index * 0.05}s` }}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <FiBriefcase size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 line-clamp-1">{item.project_name}</h3>
                  <p className="text-xs text-slate-500">{item.company_name}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-500">
                <FiCalendar className="text-slate-400" /> {formatDate(item.due_date)}
              </div>
              {item.assigned_to ? (
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  <FiUser size={12} /> {item.assigned_to_name}
                </span>
              ) : (
                <button onClick={() => { setSelectedProject(item); setAssignModal(true); }} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors">
                  + Assign
                </button>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-50 flex gap-2">
              <button onClick={() => { setSelectedProject(item); setViewModal(true); }} className="flex-1 py-2 rounded-lg bg-slate-50 text-slate-600 font-medium hover:bg-slate-100 transition-colors flex items-center justify-center gap-2 text-xs">
                <FiEye /> View
              </button>
              <button onClick={() => openEditModal(item)} className="flex-1 py-2 rounded-lg bg-emerald-50 text-emerald-600 font-medium hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2 text-xs">
                <FiEdit /> Edit
              </button>
              <button onClick={() => handleDeleteProject(item)} className="flex-1 py-2 rounded-lg bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2 text-xs">
                <FiTrash /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-sm">ID</th>
                <th className="p-4 font-semibold text-sm">Project Name</th>
                <th className="p-4 font-semibold text-sm">Company</th>
                <th className="p-4 font-semibold text-sm">Assigned To</th>
                <th className="p-4 font-semibold text-sm">Due Date</th>
                <th className="p-4 font-semibold text-sm">Updated At</th>
                <th className="p-4 font-semibold text-sm">Files</th>
                <th className="p-4 font-semibold text-sm text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filterProject.map((item, index) => (
                <tr key={item.project_id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="p-4 text-slate-500 font-mono text-xs">#{item.project_id}</td>
                  <td className="p-4 font-medium text-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs">
                        <FiBriefcase />
                      </div>
                      {item.project_name}
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{item.company_name}</td>
                  <td className="p-4">
                    {item.assigned_to ? (
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs border border-emerald-200">
                          {item.assigned_to_name.charAt(0)}
                        </span>
                        <span className="text-sm text-slate-700">{item.assigned_to_name}</span>
                      </div>
                    ) : (
                      <button onClick={() => { setSelectedProject(item); setAssignModal(true); }} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100 transition-all active:scale-95">
                        + Assign User
                      </button>
                    )}
                  </td>
                  <td className="p-4 text-slate-500 text-sm font-mono">{formatDate(item.due_date)}</td>
                  <td className="p-4 text-slate-500 text-sm font-mono">{formatDate(item.updated_at)}</td>
                  <td className="p-4">
                    {(() => {
                      const filePaths = item.file_paths
                        ? JSON.parse(item.file_paths || "[]")
                        : (typeof item.attachments === 'string'
                          ? JSON.parse(item.attachments || "[]")
                          : (item.attachments || []));

                      if (filePaths.length === 0) return <span className="text-slate-300 text-xs italic">No Files</span>;

                      return (
                        <div className="flex flex-col gap-1">
                          {item.status === 'COMPLETED' && (
                            <button
                              onClick={() => handleDownloadFile(filePaths[filePaths.length - 1])}
                              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg font-bold text-xs hover:bg-emerald-600 hover:text-white transition-all border border-emerald-100"
                            >
                              <FiCheckCircle size={14} />
                              Final File
                            </button>
                          )}
                          <button
                            onClick={() => handleDownloadAllAsZIP(item.project_id)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg font-bold text-xs hover:bg-blue-600 hover:text-white transition-all border border-blue-100"
                          >
                            <FiDownload size={14} />
                            Download All ({filePaths.length})
                          </button>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="p-4 flex justify-center gap-2">
                    <button onClick={() => { setSelectedProject(item); setViewModal(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="View Details">
                      <FiEye size={18} />
                    </button>
                    <button onClick={() => openEditModal(item)} className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Edit">
                      <FiEdit size={18} />
                    </button>
                    <button onClick={() => handleDeleteProject(item)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                      <FiTrash size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filterProject.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400 italic">No projects found matching your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= VIEW MODAL ================= */}
      {viewModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-4">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FiBriefcase className="text-indigo-500" /> Project Details
              </h2>
              <button onClick={() => setViewModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Project Name</label>
                  <p className="text-lg font-bold text-slate-800 mt-1">{selectedProject.project_name}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Company</label>
                  <p className="text-base font-medium text-slate-700 mt-1">{selectedProject.company_name}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Due Date</label>
                  <p className="text-base font-medium text-slate-700 mt-1 flex items-center gap-2"><FiCalendar /> {formatDate(selectedProject.due_date)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Contact Email</label>
                  <p className="text-base font-medium text-slate-700 mt-1">{selectedProject.email}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Contact Phone</label>
                  <p className="text-base font-medium text-slate-700 mt-1">{selectedProject.phone}</p>
                </div>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Description</label>
                <div className="mt-2 p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 leading-relaxed text-sm">
                  {selectedProject.description}
                </div>
              </div>

              {(() => {
                const filePaths = selectedProject.file_paths
                  ? JSON.parse(selectedProject.file_paths || "[]")
                  : (typeof selectedProject.attachments === 'string'
                    ? JSON.parse(selectedProject.attachments || "[]")
                    : (selectedProject.attachments || []));

                if (filePaths.length === 0) return null;

                return (
                  <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Project Attachments</label>
                      {selectedProject.status === 'COMPLETED' && (
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                          Status: Completed
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filePaths.map((path, idx) => {
                        const isFinal = selectedProject.status === 'COMPLETED' && idx === filePaths.length - 1;
                        return (
                          <button
                            key={idx}
                            onClick={() => handleDownloadFile(path)}
                            className={`flex items-center justify-between p-4 rounded-2xl border transition-all group relative overflow-hidden ${isFinal
                              ? "bg-emerald-50 border-emerald-200 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-100"
                              : "bg-white border-slate-200 hover:border-blue-400 hover:shadow-md"
                              }`}
                          >
                            <div className="flex items-center gap-4 relative z-10">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isFinal ? "bg-white text-emerald-600 shadow-sm" : "bg-blue-50 text-blue-600"
                                }`}>
                                <FiDownload size={24} />
                              </div>
                              <div className="text-left">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-black text-slate-800 line-clamp-1 max-w-[140px] leading-tight">{path.split('/').pop()}</p>
                                  {isFinal && <FiCheckCircle className="text-emerald-500" size={14} />}
                                </div>
                                <p className={`text-[10px] font-bold uppercase tracking-widest ${isFinal ? "text-emerald-500" : "text-slate-400"}`}>
                                  {isFinal ? "Final Version" : "Attachment"}
                                </p>
                              </div>
                            </div>
                            <FiDownload className={`relative z-10 transition-colors ${isFinal ? "text-emerald-200 group-hover:text-emerald-500" : "text-slate-200 group-hover:text-blue-500"}`} size={20} />
                            {isFinal && <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100/30 rounded-full -mr-8 -mt-8 animate-pulse" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end p-6 bg-slate-50 border-t border-slate-100">
              <button onClick={() => setViewModal(false)} className="px-6 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADD MODAL ================== */}

      {addModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FiEdit className="text-emerald-500" /> Add Project
              </h2>
              <button onClick={() => setAddModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleAddProject} className="p-4 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Project Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={addForm.project_name}
                    onChange={(e) => setAddForm({ ...addForm, project_name: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter project name"
                  />
                  {addErrors.project_name && <span className="text-red-500 text-xs mt-1 block">{addErrors.project_name}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Company <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={addForm.company_name}
                    onChange={(e) => setAddForm({ ...addForm, company_name: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter company name"
                  />
                  {addErrors.company_name && <span className="text-red-500 text-xs mt-1 block">{addErrors.company_name}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Due Date <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={addForm.due_date}
                    onChange={(e) => setAddForm({ ...addForm, due_date: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                  {addErrors.due_date && <span className="text-red-500 text-xs mt-1 block">{addErrors.due_date}</span>}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Contact Email <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter contact email"
                  />
                  {addErrors.email && <span className="text-red-500 text-xs mt-1 block">{addErrors.email}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Contact Phone <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter 10 digit phone number"
                  />
                  {addErrors.phone && <span className="text-red-500 text-xs mt-1 block">{addErrors.phone}</span>}
                </div>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Assign To</label>
                <select
                  value={addForm.assigned_to || ""}
                  onChange={(e) => setAddForm({ ...addForm, assigned_to: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                >
                  <option value="">Unassigned</option>
                  {users.filter(u => u.role === 'user').map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Description <span className="text-red-500">*</span></label>
                <textarea
                  value={addForm.description}
                  onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                  rows={4}
                  placeholder="Enter project requirements, details, and functionalities"
                />
                {addErrors.description && <span className="text-red-500 text-xs mt-1 block">{addErrors.description}</span>}
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Attachments</label>
                <div className="mt-1 p-4 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-center cursor-pointer hover:bg-slate-100 transition-colors relative">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="text-blue-500 font-bold text-sm">+ Upload Files</span>
                    <span className="text-slate-400 text-xs">Drag & drop or click to upload</span>
                  </div>
                </div>
                {selectedFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {selectedFiles.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg text-xs text-blue-700 font-bold border border-blue-100">
                        <span className="truncate max-w-[200px]">{file.name}</span>
                        <button type="button" onClick={() => setSelectedFiles(selectedFiles.filter((_, idx) => idx !== i))} className="text-red-500 hover:text-red-700">
                          <FiX />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setAddModal(false)} className="px-6 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">
                  Add Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ================= EDIT MODAL ================= */}
      {editModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FiEdit className="text-emerald-500" /> Edit Project
              </h2>
              <button onClick={() => setEditModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleUpdateProject} className="p-4 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Project Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={editForm.project_name}
                    onChange={(e) => setEditForm({ ...editForm, project_name: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter project name"
                  />
                  {editErrors.project_name && <span className="text-red-500 text-xs mt-1 block">{editErrors.project_name}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Company <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={editForm.company_name}
                    onChange={(e) => setEditForm({ ...editForm, company_name: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter company name"
                  />
                  {editErrors.company_name && <span className="text-red-500 text-xs mt-1 block">{editErrors.company_name}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Due Date <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    value={editForm.due_date}
                    onChange={(e) => setEditForm({ ...editForm, due_date: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                  {editErrors.due_date && <span className="text-red-500 text-xs mt-1 block">{editErrors.due_date}</span>}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Contact Email <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter contact email"
                  />
                  {editErrors.email && <span className="text-red-500 text-xs mt-1 block">{editErrors.email}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Contact Phone <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                    placeholder="Enter 10 digit phone number"
                  />
                  {editErrors.phone && <span className="text-red-500 text-xs mt-1 block">{editErrors.phone}</span>}
                </div>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Assign To</label>
                <select
                  value={editForm.assigned_to || selectedProject?.assigned_to || ""}
                  onChange={(e) => setEditForm({ ...editForm, assigned_to: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none"
                >
                  <option value="">Unassigned</option>
                  {users.filter(u => u.role === 'user').map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Description <span className="text-red-500">*</span></label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                  rows={4}
                  placeholder="Enter project requirements, details, and functionalities"
                />
                {editErrors.description && <span className="text-red-500 text-xs mt-1 block">{editErrors.description}</span>}
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Add New Attachments</label>
                <div className="mt-1 p-4 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-center cursor-pointer hover:bg-slate-100 transition-colors relative">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="text-blue-500 font-bold text-sm">+ Upload Files</span>
                    <span className="text-slate-400 text-xs">These will be added to existing project files</span>
                  </div>
                </div>
                {selectedFiles.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedFiles.map((file, idx) => (
                      <span key={idx} className="text-[10px] bg-blue-100 text-blue-700 px-2 py-1 rounded-md border border-blue-200">{file.name}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setEditModal(false)} className="px-6 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= ASSIGN MODAL ================= */}
      {assignModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Assign Project</h2>
              <button onClick={() => setAssignModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 p-3 rounded-lg flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <FiBriefcase />
                </div>
                <div>
                  <p className="text-xs text-blue-600 font-bold uppercase">Project</p>
                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{selectedProject.project_name}</p>
                </div>
              </div>

              <label className="text-sm font-bold text-slate-600 mb-2 block">Select User</label>
              <select
                value={assignedUser}
                onChange={(e) => setAssignedUser(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="">Choose a team member...</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                  </option>
                ))}
              </select>
            </div>
<<<<<<< HEAD
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Description *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1">{errors.description}</p>
            )}
          </div>

          {existingAttachments.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Existing Attachments
              </label>
              {existingAttachments.map((fileUrl, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                >
                  <span className="truncate flex items-center gap-1.5">
                    <FiPaperclip /> {fileUrl.split("/").pop()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setExistingAttachments((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-rose-600"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Attachments (Max 5)
            </label>
            <input
              type="file"
              multiple
              onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : editingId ? "Update Project" : "Add Project"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Modal */}
      <Modal
        isOpen={assignModal}
        onClose={() => setAssignModal(false)}
        title={`Assign Project: ${assignProject?.project_name || ""}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <select
            value={assignedUserId}
            onChange={(e) => setAssignedUserId(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
          >
            <option value="">Select Employee...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAssignModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Assign
            </button>
          </div>
        </form>
      </Modal>

      {/* View Project Modal */}
      <Modal
        isOpen={Boolean(viewProject)}
        onClose={() => setViewProject(null)}
        title={viewProject?.project_name || "Project Details"}
        subtitle={viewProject?.company_name || ""}
      >
        {viewProject && (
          <div className="space-y-4 text-sm">
            <Badge>{viewProject.status}</Badge>
            <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
              {viewProject.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">Assigned To</span>
                <span className="font-semibold">{viewProject.assigned_to_name || "Unassigned"}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Due Date</span>
                <span className="font-semibold">{formatDate(viewProject.due_date)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="font-semibold">{viewProject.email || "—"}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Phone</span>
                <span className="font-semibold">{viewProject.phone || "—"}</span>
              </div>
            </div>

            {viewProject.completion_description && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                <span className="font-semibold">Completion Summary:</span>{" "}
                {viewProject.completion_description}
              </div>
            )}

            {parseAttachments(viewProject.attachments).length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-600 uppercase">Attachments</span>
                  <button
                    type="button"
                    onClick={() => handleDownloadAll(viewProject.project_id)}
                    className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <FiDownload size={13} /> Download All (ZIP)
                  </button>
                </div>
                {parseAttachments(viewProject.attachments).map((fileUrl, idx) => (
                  <a
                    key={idx}
                    href={
                      fileUrl.startsWith("http")
                        ? fileUrl
                        : `${api.defaults.baseURL}/admin/projects/download?path=${encodeURIComponent(fileUrl)}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-700"
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <FiPaperclip /> {fileUrl.split("/").pop()}
                    </span>
                    <FiDownload size={14} className="text-blue-600 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Projects;
=======

            <div className="flex justify-end gap-3 p-6 pt-2">
              <button onClick={() => setAssignModal(false)} className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors">
                Cancel
              </button>
              <button disabled={!assignedUser} onClick={handleAssign} className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100">
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
