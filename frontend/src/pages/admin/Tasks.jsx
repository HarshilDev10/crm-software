<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
=======
import React, { useEffect, useState, useRef } from "react";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiEdit,
<<<<<<< HEAD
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
=======
  FiTrash,
  FiPlus,
  FiCalendar,
  FiUser,
  FiDownload
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const Tasks = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);
<<<<<<< HEAD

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
=======
  const processedHighlight = useRef(null);

  useEffect(() => {
    if (highlightId) {
      // Immediately clear the location state to prevent re-highlight on refresh
      navigate(location.pathname, { replace: true, state: {} });
      setActiveHighlight(highlightId);

      // Stop the highlight after 7 seconds
      const timer = setTimeout(() => {
        setActiveHighlight(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [highlightId, location.pathname, navigate]);

  // ✅ Real-time Socket Updates
  useSocket("task:created", () => {
    fetchAllData();
  });

  useSocket("task:updated", () => {
    fetchAllData();
  });

  useSocket("task:deleted", () => {
    fetchAllData();
  });

  const [totalTasks, setTotalTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [inProgressTasks, setInProgressTasks] = useState(0);
  const [overdueTasks, setOverdueTasks] = useState(0);
  const [todoTasks, setToDoTasks] = useState([]);
  const [inProgressData, setInProgressData] = useState([]);
  const [users, setUsers] = useState([]);
  const [completedTaskData, setCompletedTaskData] = useState([]);
  const [editModal, setEditModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [modal, setModal] = useState(false);
  const [errors, setErrors] = useState({});

  const [taskFiles, setTaskFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    setTaskFiles((prev) => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    const updatedFiles = taskFiles.filter((_, i) => i !== index);
    setTaskFiles(updatedFiles);
  };

  const safeAttachments = (attachments) => {
    if (!attachments) return [];
    if (Array.isArray(attachments)) return attachments;
    try {
      const parsed = typeof attachments === 'string' ? JSON.parse(attachments) : attachments;
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Failed to parse attachments:", e);
      return [];
    }
  };

  const removeExistingAttachment = (index) => {
    setEditTask(prev => {
      const attachments = safeAttachments(prev.attachments);
      const updated = attachments.filter((_, i) => i !== index);
      return { ...prev, attachments: JSON.stringify(updated) };
    });
  };



  const [addTask, setAddTask] = useState({
    title: "",
    description: "",
    status: "TO_DO",
    priority: "LOW",
    due_date: "",
    assigned_to: ""
  });

  const handleOpenAddModal = () => {
    setAddTask({ title: "", description: "", status: "TO_DO", priority: "LOW", due_date: "", assigned_to: "" });
    setEditTask(null);
    setErrors({});
    setModal(true);
  };

  const openEditModal = (task) => {
    // Format date for HTML date input (YYYY-MM-DD)
    const formattedDate = task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : "";
    // Ensure attachments is handled as a string or array correctly
    const attachments = typeof task.attachments === 'string' ? task.attachments : JSON.stringify(task.attachments || []);
    setEditTask({ ...task, due_date: formattedDate, attachments });
    setEditModal(true);
    setErrors({});
  };

  const handleDownload = (fileUrl) => {
    if (!fileUrl) return;
    if (fileUrl.startsWith("http")) {
      window.open(fileUrl, "_blank");
      return;
    }
    const rawFilename = fileUrl.split("/").pop();
    const downloadUrl = `${api.defaults.baseURL}/tasks/download/${rawFilename}`;
    window.open(downloadUrl, "_blank");
  };

  const handleDownloadAllAsZIP = (taskId) => {
    if (!taskId) {
      toast.error('No task selected');
      return;
    }
    const downloadUrl = `${api.defaults.baseURL}/tasks/download-all/${taskId}`;
    window.location.href = downloadUrl;
    toast.success("Generating ZIP archive...");
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  // --- FETCH FUNCTIONS ---
  const fetchTotalTasks = async () => {
    try { const response = await api.get('/tasks/total'); setTotalTasks(response.data.total); } catch (err) { console.log(err); }
  }
  const fetchCompletedTasks = async () => {
    try { const response = await api.get('/tasks/completed'); setCompletedTasks(response.data.completed); } catch (err) { console.log(err); }
  }
  const fetchInProgressTasks = async () => {
    try { const response = await api.get('/tasks/in_progress'); setInProgressTasks(response.data.in_progress); } catch (err) { console.log(err); }
  }
  const fetchOverdueTasks = async () => {
    try { const response = await api.get('/tasks/overdues'); setOverdueTasks(response.data.overdue); } catch (err) { console.log(err); }
  }
  const fetchToDoTasks = async () => {
    try { const response = await api.get('/tasks'); setToDoTasks(response.data); } catch (err) { console.log(err); }
  }
  const fetchInProgressData = async () => {
    try { const response = await api.get('/tasks/inProgress'); setInProgressData(response.data); } catch (err) { console.log(err); }
  }
  const fetchCompletedTaskData = async () => {
    try { const response = await api.get('/tasks/completedData'); setCompletedTaskData(response.data); } catch (err) { console.log(err); }
  }
  const fetchUsers = async () => {
    try { const response = await api.get('/users'); setUsers(response.data); } catch (err) { console.log(err); }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete?')) return;
    try {
      await api.delete(`/tasks/delete/${id}`)
      toast.success('Task Deleted Successfully!')
      fetchAllData();
    } catch (err) {
      console.log(err);
      toast.error('Failed to delete task!');
    }
  }

  const fetchAllData = () => {
    fetchToDoTasks();
    fetchCompletedTasks();
    fetchOverdueTasks();
    fetchInProgressTasks();
    fetchTotalTasks();
    fetchInProgressData();
    fetchCompletedTaskData();
  }

  useEffect(() => {
    if (activeHighlight) {
      const timer = setTimeout(() => {
        const elements = document.querySelectorAll('.blink-effect');
        const visibleElement = Array.from(elements).find(el => el.offsetParent !== null);
        if (visibleElement) {
          visibleElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        // Reset processed ref to allow highlighting the same item again if navigated back
        processedHighlight.current = null;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeHighlight, todoTasks, inProgressData, completedTaskData]);

  const validateTaskForm = (values) => {
    let newErrors = {};
    if (!values.title || !values.title.trim()) {
      newErrors.title = "Title is required.";
    } else if (values.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters.";
    }

    if (!values.description || !values.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (!values.due_date) {
      newErrors.due_date = "Due date is required.";
    }

    return newErrors;
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const validationErrors = validateTaskForm(addTask);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix form errors");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("title", addTask.title);
      formData.append("description", addTask.description);
      formData.append("status", addTask.status);
      formData.append("priority", addTask.priority);
      formData.append("due_date", addTask.due_date);
      formData.append("assigned_to", addTask.assigned_to);

      taskFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      setIsUploading(true);
      setUploadProgress(0);

      await api.post("/tasks/add", formData, {
        headers: { "x-task-title": addTask.title },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        },
      });

      toast.success("Task Created Successfully!");
      setModal(false);
      setTaskFiles([]);
      fetchAllData();
    } catch (err) {
      console.log("CREATE TASK ERROR:", err.response?.data || err);
      toast.error(err.response?.data?.error || "Failed to Create Task!");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }

  };


  const handleEdit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      formData.append("title", editTask.title);
      formData.append("description", editTask.description);
      formData.append("status", editTask.status);
      formData.append("priority", editTask.priority);
      formData.append("due_date", editTask.due_date);
      formData.append("assigned_to", editTask.assigned_to);
      formData.append("existingAttachments", JSON.stringify(safeAttachments(editTask.attachments)));

      taskFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      setIsUploading(true);
      setUploadProgress(0);

      await api.put(`/tasks/edit/${editTask.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-task-title": editTask.title
        },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        },
      });

      toast.success("Task Updated Successfully!");
      setEditModal(false);
      setTaskFiles([]);
      fetchAllData();
    } catch (err) {
      console.log(err);
      toast.error("Failed to Update Task!");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };


  const handleChange = (e) => {
    const newAddTask = { ...addTask, [e.target.name]: e.target.value };
    setAddTask(newAddTask);
    setErrors(validateTaskForm(newAddTask));
  }

  const formatDate = (dateString) => {
    if (!dateString) return "No Due Date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  useEffect(() => {
    fetchAllData();
    fetchUsers();
  }, []);

  // --- COMPONENTS ---
  const StatCard = ({ icon: Icon, label, value, color, bg }) => (
    <div className="glass-card p-6 rounded-2xl flex items-center gap-5 shadow-sm transition-transform hover:scale-105 duration-300 group">
      <div className={`p-4 rounded-xl ${bg} text-${color}-600 group-hover:rotate-12 transition-transform`}>
        <Icon size={28} />
      </div>
      <div>
        <p className="text-slate-500 text-sm font-semibold uppercase tracking-wide">{label}</p>
        <h2 className={`text-4xl font-bold text-${color}-600 mt-1`}>{value}</h2>
      </div>
    </div>
  );

  const TaskCard = ({ item }) => (
    <div className={`bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden ${activeHighlight == item.id ? 'blink-effect' : ''}`}>
      <div className={`absolute top-0 left-0 w-1 h-full ${item.priority === "URGENT" ? "bg-red-500" :
        item.priority === "HIGH" ? "bg-orange-500" :
          item.priority === "MEDIUM" ? "bg-yellow-500" : "bg-blue-500"
        }`} />

      <div className="flex justify-between items-start mb-2 pl-3">
        <h4 className="font-bold text-slate-800 line-clamp-1 text-lg">{item.title}</h4>
        <div className="flex gap-2 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
          {safeAttachments(item.attachments).length > 0 && (
            <button
              onClick={() => handleDownloadAllAsZIP(item.id)}
              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
              title="Download All (ZIP)"
            >
              <FiDownload size={16} />
            </button>
          )}
          <button onClick={() => openEditModal(item)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
            <FiEdit size={16} />
          </button>
          <button onClick={() => handleDelete(item.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
            <FiTrash size={16} />
          </button>
        </div>
      </div>

      <p className="text-slate-500 text-sm mb-4 line-clamp-2 pl-3 min-h-[40px]">{item.description}</p>

      <div className="pl-3 flex flex-wrap gap-2 items-center justify-between mt-auto">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${item.priority === "URGENT" ? "bg-red-100 text-red-700 animate-pulse blink" :
            item.priority === "HIGH" ? "bg-orange-100 text-orange-700" :
              item.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" :
                "bg-blue-100 text-blue-700"
            }`}>
            {item.priority}
          </span>
          {isOverdue(item.due_date) && (
            <FiAlertTriangle className="text-red-500 animate-bounce" title="Overdue" />
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-400 font-medium bg-slate-50 px-2 py-1 rounded-md border border-slate-200">
          <FiCalendar /> {formatDate(item.due_date)}
        </div>
      </div>
      {item.assigned_user_name && (
        <div className="mt-3 pt-3 border-t border-slate-50 pl-3 flex items-center gap-2 text-xs text-slate-500">
          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
            <FiUser size={12} />
          </div>
          {item.assigned_user_name}
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full h-full">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Tasks
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">
            Manage assignments and track progress.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-md shadow-slate-900/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 font-bold"
        >
          <FiPlus size={20} /> New Task
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 animate-fadeInUp">
        <StatCard icon={FiClipboard} label="Total Tasks" value={totalTasks} color="indigo" bg="bg-indigo-100" />
        <StatCard icon={FiClock} label="In Progress" value={inProgressTasks} color="blue" bg="bg-blue-100" />
        <StatCard icon={FiCheckCircle} label="Completed" value={completedTasks} color="emerald" bg="bg-emerald-100" />
        <StatCard icon={FiAlertTriangle} label="Overdue" value={overdueTasks} color="rose" bg="bg-rose-100" />
      </div>

      {/* KANBAN BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pb-10">
        {/* COLUMN 1: TO DO */}
        <div className="flex flex-col gap-4 animate-slideInRight" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between bg-slate-200/50 p-4 rounded-xl backdrop-blur-sm">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-400"></span> To Do
            </h3>
            <span className="bg-white px-2.5 py-0.5 rounded-lg text-sm font-bold shadow-sm">{todoTasks.length}</span>
          </div>
          <div className="flex flex-col gap-4 min-h-[200px]">
            {todoTasks.map(item => <TaskCard key={item.id} item={item} />)}
            {todoTasks.length === 0 && <div className="text-center py-10 text-slate-400 italic text-sm border-2 border-dashed border-slate-200 rounded-xl">No tasks to do</div>}
          </div>
        </div>

        {/* COLUMN 2: IN PROGRESS */}
        <div className="flex flex-col gap-4 animate-slideInRight" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between bg-blue-100/50 p-4 rounded-xl backdrop-blur-sm">
            <h3 className="font-bold text-blue-900 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></span> In Progress
            </h3>
            <span className="bg-white px-2.5 py-0.5 rounded-lg text-sm font-bold shadow-sm text-blue-600">{inProgressData.length}</span>
          </div>
          <div className="flex flex-col gap-4 min-h-[200px]">
            {inProgressData.map(item => <TaskCard key={item.id} item={item} />)}
            {inProgressData.length === 0 && <div className="text-center py-10 text-slate-400 italic text-sm border-2 border-dashed border-slate-200 rounded-xl">No active tasks</div>}
          </div>
        </div>

        {/* COLUMN 3: COMPLETED */}
        <div className="flex flex-col gap-4 animate-slideInRight" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between bg-emerald-100/50 p-4 rounded-xl backdrop-blur-sm">
            <h3 className="font-bold text-emerald-900 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Completed
            </h3>
            <span className="bg-white px-2.5 py-0.5 rounded-lg text-sm font-bold shadow-sm text-emerald-600">{completedTaskData.length}</span>
          </div>
          <div className="flex flex-col gap-4 min-h-[200px]">
            {completedTaskData.map(item => <TaskCard key={item.id} item={item} />)}
            {completedTaskData.length === 0 && <div className="text-center py-10 text-slate-400 italic text-sm border-2 border-dashed border-slate-200 rounded-xl">No completed tasks</div>}
          </div>
        </div>
      </div>

      {/* MODALS */}
      {(modal || editModal) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">{editModal ? "Edit Task" : "Create New Task"}</h2>
              <button onClick={() => { setModal(false); setEditModal(false); setEditTask(null); setTaskFiles([]) }} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiPlus size={24} className="rotate-45" />
              </button>
            </div>

            <form onSubmit={editModal ? handleEdit : handleAdd} className="p-4 sm:p-6 space-y-4 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Title</label>
                <input type="text" name="title" value={editModal ? editTask.title : addTask.title}
                  onChange={editModal ? (e) => {
                    const updated = { ...editTask, title: e.target.value };
                    setEditTask(updated);
                    setErrors(validateTaskForm(updated));
                  } : handleChange}
                  className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.title ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`}
                  placeholder="Task title..." />
                {errors.title && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.title}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <textarea name="description" rows="3" value={editModal ? editTask.description : addTask.description}
                  onChange={editModal ? (e) => {
                    const updated = { ...editTask, description: e.target.value };
                    setEditTask(updated);
                    setErrors(validateTaskForm(updated));
                  } : handleChange}
                  className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.description ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none resize-none`}
                  placeholder="Task details..." />
                {errors.description && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                  <select name="status" value={editModal ? editTask.status : addTask.status}
                    onChange={editModal ? (e) => setEditTask({ ...editTask, status: e.target.value }) : handleChange}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none">
                    <option value="TO_DO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Priority</label>
                  <select name="priority" value={editModal ? editTask.priority : addTask.priority}
                    onChange={editModal ? (e) => setEditTask({ ...editTask, priority: e.target.value }) : handleChange}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Due Date</label>
                  <input type="date" name="due_date" value={editModal ? editTask.due_date : addTask.due_date}
                    onChange={editModal ? (e) => {
                      const updated = { ...editTask, due_date: e.target.value };
                      setEditTask(updated);
                      setErrors(validateTaskForm(updated));
                    } : handleChange}
                    className={`w-full px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.due_date ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none`} />
                  {errors.due_date && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.due_date}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Assign To</label>
                  <select name="assigned_to" value={editModal ? editTask.assigned_to : addTask.assigned_to}
                    onChange={editModal ? (e) => setEditTask({ ...editTask, assigned_to: e.target.value }) : handleChange}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none">
                    <option value="">Unassigned</option>
                    {users.filter(u => u.role === 'user').map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* ✅ MULTIPLE FILE UPLOAD FIELD */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Attach Files
                </label>

                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                />

                {/* ✅ SHOW UPLOADED FILES LIST */}
                {taskFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase">
                      Selected Files:
                    </p>

                    {taskFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center bg-slate-100 px-3 py-2 rounded-lg"
                      >
                        <p className="text-sm text-slate-700 truncate">
                          {file.name}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-rose-500 hover:text-rose-700 font-bold"
                        >
                          ❌
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* ✅ SHOW EXISTING ATTACHMENTS (In Edit Mode) */}
                {editModal && (() => {
                  const attachments = safeAttachments(editTask.attachments);
                  if (attachments.length === 0) return null;
                  return (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-bold text-slate-400 uppercase">
                        Existing Attachments:
                      </p>
                      {attachments.map((file, index) => (
                        <div
                          key={index}
                          className="flex flex-col gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100 group"
                        >
                          <div className="flex justify-between items-center gap-3">
                            <p className="text-sm font-bold text-slate-700 truncate flex-1">
                              {file.split('/').pop().split('-').slice(1).join('-') || file.split('/').pop()}
                            </p>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDownload(file)}
                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                title="Download File"
                              >
                                <FiDownload size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeExistingAttachment(index)}
                                className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors"
                                title="Remove existing file"
                              >
                                <FiTrash size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {editModal && editTask.completion_description && (
                <div className="space-y-1 pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-emerald-600 uppercase flex items-center gap-1">
                    <FiCheckCircle size={14} /> Completion Progress Note
                  </label>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-sm text-slate-600 italic">
                    {editTask.completion_description}
                  </div>
                </div>
              )}


              {/* ✅ UPLOAD PROGRESS BAR */}
              {isUploading && (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-bold text-blue-600 uppercase animate-pulse">
                      ☁️ Uploading to Cloud...
                    </p>
                    <span className="text-xs font-bold text-blue-700">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-300 ease-out"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setModal(false); setEditModal(false); setEditTask(null); setTaskFiles([]) }} disabled={isUploading} className="px-5 py-2 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Cancel
                </button>
                <button type="submit" disabled={isUploading} className="px-6 py-2 rounded-xl bg-blue-600 text-white font-bold shadow-lg hover:bg-blue-800 hover:scale-105 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100">
                  {isUploading ? `Uploading ${uploadProgress}%...` : (editModal ? "Save Changes" : "Create Task")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

export default Tasks;
