import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiEdit,
  FiTrash2,
  FiPlus,
  FiDownload,
  FiPaperclip,
  FiSearch,
  FiX,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate, toInputDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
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

const EMPTY_TASK = {
  title: "",
  description: "",
  status: "TO_DO",
  priority: "MEDIUM",
  due_date: "",
  assigned_to: "",
};

const Tasks = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [todoTasks, setTodoTasks] = useState([]);
  const [inProgressTasks, setInProgressTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, inProgress: 0, overdue: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("TO_DO");
  const [searchTerm, setSearchTerm] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [form, setForm] = useState(EMPTY_TASK);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!highlightId) return;
    navigate(location.pathname, { replace: true, state: {} });
    setActiveHighlight(highlightId);
    const timer = setTimeout(() => setActiveHighlight(null), 7000);
    return () => clearTimeout(timer);
  }, [highlightId, location.pathname, navigate]);

  const fetchAllTasks = useCallback(async () => {
    try {
      const [todoRes, progRes, compRes, totalRes, compCountRes, progCountRes, overdueRes] =
        await Promise.all([
          api.get("/tasks"),
          api.get("/tasks/inProgress"),
          api.get("/tasks/completedData"),
          api.get("/tasks/total"),
          api.get("/tasks/completed"),
          api.get("/tasks/in_progress"),
          api.get("/tasks/overdues"),
        ]);

      setTodoTasks(todoRes.data || []);
      setInProgressTasks(progRes.data || []);
      setCompletedTasks(compRes.data || []);
      setStats({
        total: totalRes.data?.total || 0,
        completed: compCountRes.data?.completed || 0,
        inProgress: progCountRes.data?.in_progress || 0,
        overdue: overdueRes.data?.overdue || 0,
      });
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTasks();
    api
      .get("/users")
      .then((res) => setUsers(res.data || []))
      .catch(() => setUsers([]));
  }, [fetchAllTasks]);

  useSocket("task:created", fetchAllTasks);
  useSocket("task:updated", fetchAllTasks);
  useSocket("task:deleted", fetchAllTasks);

  const openAddModal = () => {
    setEditingTaskId(null);
    setForm(EMPTY_TASK);
    setExistingAttachments([]);
    setNewFiles([]);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTaskId(task.id);
    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "TO_DO",
      priority: task.priority || "MEDIUM",
      due_date: toInputDate(task.due_date),
      assigned_to: task.assigned_to || "",
    });
    setExistingAttachments(parseAttachments(task.attachments));
    setNewFiles([]);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      nextErrors.title = "Title must be at least 3 characters";
    }
    if (!form.description.trim()) {
      nextErrors.description = "Description is required";
    }
    if (!form.due_date) {
      nextErrors.due_date = "Due date is required";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("status", form.status);
      formData.append("priority", form.priority);
      formData.append("due_date", form.due_date);
      formData.append("assigned_to", form.assigned_to || "");

      if (editingTaskId) {
        formData.append("existingAttachments", JSON.stringify(existingAttachments));
      }
      newFiles.forEach((file) => formData.append("attachments", file));

      if (editingTaskId) {
        await api.put(`/tasks/edit/${editingTaskId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Task updated successfully!");
      } else {
        await api.post("/tasks/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Task created successfully!");
      }

      setModalOpen(false);
      fetchAllTasks();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await api.delete(`/tasks/delete/${id}`);
      toast.success("Task deleted successfully!");
      fetchAllTasks();
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleDownloadAll = (taskId) => {
    window.location.href = `${api.defaults.baseURL}/tasks/download-all/${taskId}`;
    toast.success("Preparing ZIP download...");
  };

  const activeList =
    activeTab === "TO_DO"
      ? todoTasks
      : activeTab === "IN_PROGRESS"
      ? inProgressTasks
      : completedTasks;

  const filteredTasks = activeList.filter((task) => {
    const query = searchTerm.toLowerCase();
    return (
      (task.title || "").toLowerCase().includes(query) ||
      (task.description || "").toLowerCase().includes(query) ||
      (task.assigned_user_name || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading tasks..." />;
  }

  return (
    <div>
      <PageHeader
        title="Tasks Management"
        subtitle="Create, assign, and monitor task deadlines across your team."
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <FiPlus size={18} /> Add Task
          </button>
        }
      />

      {/* Task KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Tasks" value={stats.total} icon={FiClipboard} color="blue" />
        <StatCard title="In Progress" value={stats.inProgress} icon={FiClock} color="amber" />
        <StatCard title="Completed" value={stats.completed} icon={FiCheckCircle} color="emerald" />
        <StatCard title="Overdue" value={stats.overdue} icon={FiAlertTriangle} color="rose" />
      </div>

      {/* Stage Tabs & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-fit overflow-x-auto">
          {[
            { id: "TO_DO", label: `To Do (${todoTasks.length})` },
            { id: "IN_PROGRESS", label: `In Progress (${inProgressTasks.length})` },
            { id: "COMPLETED", label: `Completed (${completedTasks.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
          />
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState title="No tasks in this stage" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const files = parseAttachments(task.attachments);
            const overdue =
              task.status !== "COMPLETED" &&
              task.due_date &&
              new Date(task.due_date) < new Date(new Date().setHours(0, 0, 0, 0));

            return (
              <div
                key={task.id}
                className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-4 ${
                  activeHighlight === task.id ? "ring-2 ring-blue-500" : ""
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="font-bold text-slate-800">{task.title}</h3>
                    <Badge>{task.priority}</Badge>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 mb-3">
                    {task.description || "No description"}
                  </p>

                  {task.completion_description && (
                    <p className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-2.5 mb-3">
                      <span className="font-semibold">Completion Note:</span>{" "}
                      {task.completion_description}
                    </p>
                  )}

                  <div className="space-y-1 text-xs text-slate-500">
                    <div>
                      <span className="font-semibold text-slate-700">Assignee:</span>{" "}
                      {task.assigned_user_name || "Unassigned"}
                    </div>
                    <div className={overdue ? "text-rose-600 font-semibold" : ""}>
                      <span className="font-semibold">Due:</span> {formatDate(task.due_date)}
                      {overdue && " (Overdue)"}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge>{task.status}</Badge>
                    {files.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleDownloadAll(task.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                        title="Download all attachments as ZIP"
                      >
                        <FiDownload size={12} /> {files.length}
                      </button>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                      title="Edit Task"
                    >
                      <FiEdit size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(task.id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete Task"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTaskId ? "Edit Task" : "Create New Task"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Task Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
            {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Assign To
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
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="TO_DO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          {existingAttachments.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Existing Attachments
              </label>
              <div className="space-y-1.5">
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
                      className="text-rose-600 hover:underline ml-2"
                    >
                      <FiX size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Add Attachments (Max 5)
            </label>
            <input
              type="file"
              multiple
              onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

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
              {saving ? "Saving..." : editingTaskId ? "Update Task" : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Tasks;
