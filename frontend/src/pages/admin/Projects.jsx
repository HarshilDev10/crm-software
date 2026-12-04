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
                  </option>
                ))}
              </select>
            </div>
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
