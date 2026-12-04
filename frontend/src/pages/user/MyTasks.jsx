<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiDownload, FiEdit, FiEye, FiPaperclip, FiSearch } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate } from "../../utils/formatters";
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

const MyTasks = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [viewTask, setViewTask] = useState(null);
  const [updateTask, setUpdateTask] = useState(null);
  const [statusValue, setStatusValue] = useState("");
  const [description, setDescription] = useState("");
  const [taskFiles, setTaskFiles] = useState([]);

  useEffect(() => {
    if (!highlightId) return;
    navigate(location.pathname, { replace: true, state: {} });
    setActiveHighlight(highlightId);
    const timer = setTimeout(() => setActiveHighlight(null), 7000);
    return () => clearTimeout(timer);
  }, [highlightId, location.pathname, navigate]);

  const fetchTasks = useCallback(async () => {
    try {
      const response = await api.get("/user/tasks");
      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch {
      toast.error("Failed to load your tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

=======
import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiEdit, FiEye, FiSearch, FiClock, FiCheckCircle, FiAlertCircle, FiFilter, FiX, FiLayers, FiTrash, FiDownload } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";

const TasksTable = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(highlightId);
  const processedHighlight = useRef(null);

  useEffect(() => {
    if (highlightId && processedHighlight.current !== highlightId) {
      processedHighlight.current = highlightId;
      setActiveHighlight(highlightId);
      const timer = setTimeout(() => {
        setActiveHighlight(null);
        // Clear highlightId from location state
        navigate(location.pathname, { replace: true, state: {} });
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [highlightId, location.pathname, navigate]);

  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [viewTasks, setViewTasks] = useState(null);
  const [taskViewModal, setTaskViewModal] = useState(false);
  const [statusValue, setStatusValue] = useState("");
  const [editTask, setEditTask] = useState(null);
  const [updateTaskModal, setUpdateTaskModal] = useState(false)
  const [taskFiles, setTaskFiles] = useState([]);
  const [updateDescription, setUpdateDescription] = useState("");

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setTaskFiles((prev) => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setTaskFiles(taskFiles.filter((_, i) => i !== index));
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

  const fetchTasks = async () => {
    try {
      const response = await api.get(`/user/tasks`);
      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.log("Error Loading Task Data!", err);
      setTasks([]);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ✅ Real-time Socket Updates
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  useSocket("task:created", fetchTasks);
  useSocket("task:updated", fetchTasks);
  useSocket("task:deleted", fetchTasks);
  useSocket("task:assigned", fetchTasks);

<<<<<<< HEAD
  const openUpdateModal = (task) => {
    setUpdateTask(task);
    setStatusValue(task.status || "TO_DO");
    setDescription(task.completion_description || "");
    setTaskFiles([]);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!updateTask) return;

    if (!description.trim()) {
      toast.error("Please enter a progress or completion note");
      return;
    }

    const existingList = parseAttachments(updateTask.attachments);
    if (statusValue === "COMPLETED" && taskFiles.length === 0 && existingList.length === 0) {
      toast.error("Please attach at least one file to mark task as completed");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("status", statusValue);
      formData.append("description", description.trim());
      formData.append("existingAttachments", JSON.stringify(existingList));
      taskFiles.forEach((file) => formData.append("attachments", file));

      await api.put(`/tasks/status/${updateTask.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Task updated successfully!");
      setUpdateTask(null);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update task");
    } finally {
      setSaving(false);
=======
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
      }, 500); // reduced delay for better feel
      return () => clearTimeout(timer);
    }
  }, [activeHighlight, tasks]);

  const updateTaskStatus = async () => {
    try {
      if (!statusValue) {
        toast.error("Please select a status");
        return;
      }

      if (!updateDescription.trim()) {
        toast.error("Update description is required");
        return;
      }

      const existingattachmentsList = safeAttachments(editTask.attachments);

      if (statusValue === "COMPLETED" && taskFiles.length === 0 && existingattachmentsList.length === 0) {
        toast.error("At least one file is required for completion");
        return;
      }

      const formData = new FormData();
      formData.append("status", statusValue);
      formData.append("title", editTask.title); // ✅ Added title for correct Cloudinary folder
      formData.append("description", updateDescription);
      formData.append("existingAttachments", JSON.stringify(existingattachmentsList));
      taskFiles.forEach(file => formData.append("attachments", file));

      await api.put(`/tasks/status/${editTask.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-task-title": editTask.title
        }
      });
      toast.success("Status Updated!");
      setUpdateTaskModal(false);
      setTaskFiles([]);
      setUpdateDescription("");
      fetchTasks();
      handleView(editTask.id);
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.error || "Failed to update status");
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    }
  };

  const handleDownload = (fileUrl) => {
    if (fileUrl.startsWith("http")) {
      window.open(fileUrl, "_blank");
      return;
    }
<<<<<<< HEAD
    const filename = fileUrl.split("/").pop();
    window.open(`${api.defaults.baseURL}/tasks/download/${filename}`, "_blank");
  };

  const handleDownloadAll = (taskId) => {
    window.location.href = `${api.defaults.baseURL}/tasks/download-all/${taskId}`;
    toast.success("Preparing ZIP download...");
  };

  const filteredTasks = tasks.filter((task) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (task.title || "").toLowerCase().includes(query) ||
      (task.description || "").toLowerCase().includes(query);
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) {
    return <LoadingSpinner label="Loading your tasks..." />;
  }

  return (
    <div>
      <PageHeader
        title="My Tasks"
        subtitle="View your assigned tasks, download files, and submit completion updates."
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-3 justify-between">
        <div className="relative w-full lg:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Status</option>
            <option value="TO_DO">To Do</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState title="No tasks assigned" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 ${
                  activeHighlight === task.id ? "ring-2 ring-blue-500" : ""
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-slate-800">{task.title}</h3>
                  <Badge>{task.status}</Badge>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Due: {formatDate(task.due_date)}</span>
                  <Badge>{task.priority}</Badge>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setViewTask(task)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => openUpdateModal(task)}
                    className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                  >
                    Update Status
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
                    <th className="p-4">Task</th>
                    <th className="p-4 text-center">Priority</th>
                    <th className="p-4 text-center">Due Date</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      className={`hover:bg-slate-50/70 ${
                        activeHighlight === task.id ? "bg-blue-50" : ""
                      }`}
                    >
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{task.title}</div>
                        <div className="text-xs text-slate-500 max-w-md truncate">
                          {task.description}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{task.priority}</Badge>
                      </td>
                      <td className="p-4 text-center text-slate-600">{formatDate(task.due_date)}</td>
                      <td className="p-4 text-center">
                        <Badge>{task.status}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setViewTask(task)}
                            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="View Task"
                          >
                            <FiEye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openUpdateModal(task)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Update Status"
                          >
                            <FiEdit size={16} />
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

      {/* View Task Modal */}
      <Modal
        isOpen={Boolean(viewTask)}
        onClose={() => setViewTask(null)}
        title={viewTask?.title || "Task Details"}
      >
        {viewTask && (
          <div className="space-y-4 text-sm">
            <div className="flex gap-2">
              <Badge>{viewTask.status}</Badge>
              <Badge>{viewTask.priority}</Badge>
            </div>
            <p className="text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {viewTask.description}
            </p>
            <p className="text-xs text-slate-500">
              <span className="font-semibold">Due Date:</span> {formatDate(viewTask.due_date)}
            </p>
            {viewTask.completion_description && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs">
                <span className="font-semibold">Update Note:</span>{" "}
                {viewTask.completion_description}
              </div>
            )}

            {parseAttachments(viewTask.attachments).length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 uppercase">Attachments</span>
                  <button
                    type="button"
                    onClick={() => handleDownloadAll(viewTask.id)}
                    className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <FiDownload size={13} /> Download ZIP
                  </button>
                </div>
                {parseAttachments(viewTask.attachments).map((fileUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleDownload(fileUrl)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-700 cursor-pointer"
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <FiPaperclip /> {fileUrl.split("/").pop()}
                    </span>
                    <FiDownload size={14} className="text-blue-600 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={Boolean(updateTask)}
        onClose={() => setUpdateTask(null)}
        title={`Update Task: ${updateTask?.title || ""}`}
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Status
            </label>
            <select
              value={statusValue}
              onChange={(e) => setStatusValue(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            >
              <option value="TO_DO">To Do</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Progress / Completion Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you worked on or completed..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Upload Work Files {statusValue === "COMPLETED" ? "(Required if none attached)" : ""}
            </label>
            <input
              type="file"
              multiple
              onChange={(e) => setTaskFiles(Array.from(e.target.files || []))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setUpdateTask(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Updating..." : "Save Update"}
            </button>
          </div>
        </form>
      </Modal>
=======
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

  const handleView = async (id) => {
    if (!id) return;
    try {
      setViewTasks(null);
      const res = await api.get(`/tasks/view/${id}`);
      setViewTasks(res.data);
      setTaskViewModal(true);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load task details");
    }
  };

  const filteredTasks = tasks.filter((item) => {
    const searchLow = searchTerm.toLowerCase();
    const matchesSearch = (item.title || "").toLowerCase().includes(searchLow) || (item.description || "").toLowerCase().includes(searchLow);
    const matchesStatus = statusFilter === "all" ? true : item.status === statusFilter;
    const matchesPriority = priorityFilter === "all" ? true : item.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const formatDate = (dateString, includeTime = false) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    const options = {
      day: "2-digit",
      month: "short",
      year: "numeric",
      ...(includeTime && { hour: "2-digit", minute: "2-digit", hour12: true })
    };
    return date.toLocaleString("en-IN", options);
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case "COMPLETED": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "IN_PROGRESS": return "bg-amber-100 text-amber-700 border-amber-200";
      case "PENDING": return "bg-rose-100 text-rose-700 border-rose-200";
      case "TO_DO": return "bg-blue-100 text-blue-700 border-blue-200";
      default: return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const getPriorityStyles = (priority) => {
    switch (priority) {
      case "URGENT": return "text-rose-600 font-black blink";
      case "HIGH": return "text-amber-600 font-bold";
      case "MEDIUM": return "text-blue-600 font-bold";
      default: return "text-slate-500 font-medium";
    }
  };

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            My Tasks
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Coordinate and execute your assigned responsibilities.</p>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search tasks by title or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto overflow-x-auto">
          <div className="relative min-w-[140px]">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-8 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-600 outline-none appearance-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="TO_DO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <div className="relative min-w-[140px]">
            <FiLayers className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full pl-8 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-600 outline-none appearance-none cursor-pointer"
            >
              <option value="all">All Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>
      </div>

      {/* MOBILE LIST */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {filteredTasks.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-400">No tasks assigned.</div>
        ) : (
          filteredTasks.map((task, index) => (
            <div key={task.id} className={`glass-card p-5 rounded-xl border border-slate-100 animate-fadeInUp ${activeHighlight == task.id ? 'blink-effect' : ''}`} style={{ animationDelay: `${index * 0.05}s` }}>
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-slate-800 line-clamp-1">{task.title}</h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusStyles(task.status)}`}>{task.status}</span>
              </div>
              <p className="text-xs text-slate-500 mb-4 line-clamp-2">{task.description}</p>
              <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                <div className="flex gap-4">
                  <div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mb-0.5">Priority</div>
                    <div className={`text-[10px] ${getPriorityStyles(task.priority)}`}>{task.priority}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mb-0.5">Due Date</div>
                    <div className="text-[10px] font-bold text-slate-700 flex items-center gap-1"><FiClock size={10} />{formatDate(task.due_date)}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {safeAttachments(task.attachments).length > 0 && (
                    <button onClick={() => handleDownloadAllAsZIP(task.id)} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all" title="Download All (ZIP)"><FiDownload size={16} /></button>
                  )}
                  <button onClick={() => { setEditTask(task); setStatusValue(task.status); setUpdateDescription(""); setUpdateTaskModal(true); }} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all" title="Edit Status"><FiEdit size={16} /></button>
                  <button onClick={() => handleView(task.id)} className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-600 hover:text-white transition-all" title="View Details"><FiEye size={16} /></button>
                  <button onClick={() => toast.error("Delete functionality coming soon")} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all" title="Delete Task"><FiTrash size={16} /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-sm">Task Assignment</th>
              <th className="p-4 font-semibold text-sm text-center">Status</th>
              <th className="p-4 font-semibold text-sm text-center">Priority</th>
              <th className="p-4 font-semibold text-sm text-center">Due Date</th>
              <th className="p-4 font-semibold text-sm text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredTasks.length === 0 ? (
              <tr><td colSpan="5" className="p-10 text-center text-slate-400 italic">No tasks found.</td></tr>
            ) : (
              filteredTasks.map((task) => (
                <tr key={task.id} className={`hover:bg-blue-50/40 transition-colors ${activeHighlight == task.id ? 'blink-effect' : ''}`}>
                  <td className="p-4 max-w-sm">
                    <div className="font-bold text-slate-800">{task.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5 line-clamp-1 italic">{task.description}</div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusStyles(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`text-[10px] uppercase tracking-widest ${getPriorityStyles(task.priority)}`}>{task.priority}</span>
                  </td>
                  <td className="p-4 text-center">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 rounded-lg text-xs font-bold text-slate-600">
                      <FiClock size={12} className="text-slate-400" />
                      {formatDate(task.due_date)}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2">
                      {safeAttachments(task.attachments).length > 0 && (
                        <button onClick={() => handleDownloadAllAsZIP(task.id)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Download All (ZIP)"><FiDownload size={18} /></button>
                      )}
                      {task.status !== "COMPLETED" && (
                        <button onClick={() => { setEditTask(task); setStatusValue(task.status); setUpdateDescription(""); setUpdateTaskModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Change Status"><FiEdit size={18} /></button>
                      )}
                      <button onClick={() => handleView(task.id)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details"><FiEye size={20} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* VIEW MODAL */}
      {taskViewModal && viewTasks && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Task Detail</h2>
              <button onClick={() => setTaskViewModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors"><FiX size={24} /></button>
            </div>
            <div className="p-4 sm:p-8 max-h-[60vh] sm:max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Task ID</label>
                  <p className="text-lg font-black text-slate-800">#{viewTasks.id}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Deadline</label>
                  <p className="text-sm font-bold text-slate-700">{formatDate(viewTasks.due_date)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Status</label>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${getStatusStyles(viewTasks.status)} border`}>{viewTasks.status}</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Priority</label>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${getPriorityStyles(viewTasks.priority)}`}>{viewTasks.priority}</span>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">{viewTasks.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-400 font-medium">
                    <FiCheckCircle /> Assigned by Administrative System
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Description & Scope</label>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-600 leading-relaxed min-h-[100px] whitespace-pre-wrap">
                    {viewTasks.description || "No extensive documentation provided for this task."}
                  </div>
                </div>

                {viewTasks.completion_description && (
                  <div>
                    <label className="text-xs font-bold text-emerald-500 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                      <FiCheckCircle size={14} /> Completion Progress Note
                    </label>
                    <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-sm text-slate-700 leading-relaxed italic shadow-inner">
                      {viewTasks.completion_description}
                    </div>
                  </div>
                )}

                {/* ✅ Task Attachments */}
                {(() => {
                  const attachments = safeAttachments(viewTasks.attachments);
                  if (attachments.length === 0) return null;
                  return (
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">Task Attachments</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {attachments.map((file, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-all group">
                            <button
                              onClick={() => handleDownload(file)}
                              className="text-xs font-bold text-slate-600 truncate max-w-[180px] hover:text-blue-600 hover:underline transition-colors"
                            >
                              {file.split("/").pop().replace(/^\d+_/, "")}
                            </button>
                            <button
                              onClick={() => handleDownload(file)}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5"
                              title="Download File"
                            >
                              <FiDownload size={16} />
                              <span className="text-[10px] font-bold">Download</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                <div className="flex gap-8 border-t border-slate-100 pt-6">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Initiated</label>
                    <p className="text-xs font-bold text-slate-600">{formatDate(viewTasks.created_at, true)}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Last Updated</label>
                    <p className="text-xs font-bold text-slate-600">{formatDate(viewTasks.updated_at, true)}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button onClick={() => setTaskViewModal(false)} className="px-8 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {updateTaskModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[60] animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="p-6 bg-slate-50 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Update Task Progress</h3>
            </div>
            <div className="p-8">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase block mb-2">Target Phase</label>
                  <select value={statusValue} onChange={(e) => setStatusValue(e.target.value)} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100">
                    <option value="">Select Phase...</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="PENDING">Pending</option>
                    <option value="COMPLETED">Mark as Completed</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase block mb-2">Update Note</label>
                  <textarea
                    value={updateDescription}
                    onChange={(e) => setUpdateDescription(e.target.value)}
                    rows={3}
                    className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 resize-none"
                    placeholder="Provide details about this status update..."
                  />
                </div>

                {/* FILE UPLOAD IN STATUS UPDATE */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase block">Attachments</label>
                  <div className="relative group">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-100/50 hover:border-blue-400 transition-all cursor-pointer">
                      <div className="flex flex-col items-center justify-center">
                        <FiDownload className="text-slate-400 mb-2 group-hover:text-blue-500 transition-all" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Inject Files</p>
                      </div>
                      <input type="file" multiple onChange={handleFileChange} className="hidden" />
                    </label>
                  </div>

                  {/* NEW FILES */}
                  {taskFiles.length > 0 && (
                    <div className="space-y-2">
                      {taskFiles.map((file, index) => (
                        <div key={index} className="flex justify-between items-center bg-blue-50/50 px-4 py-2 rounded-xl border border-blue-100">
                          <span className="text-[10px] font-bold text-blue-700 truncate">{file.name}</span>
                          <button type="button" onClick={() => removeFile(index)} className="text-rose-500 hover:text-rose-700 font-bold">❌</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {editTask && (() => {
                    const files = safeAttachments(editTask.attachments);
                    if (files.length === 0) return null;
                    return (
                      <div className="space-y-2">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Intelligence</p>
                        {files.map((file, index) => (
                          <div key={index} className="flex justify-between items-center bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
                            <span className="text-[10px] font-bold text-slate-600 truncate">{file.split("/").pop().replace(/^\d+_/, "")}</span>
                            <button type="button" onClick={() => removeExistingAttachment(index)} className="text-rose-500 hover:text-rose-700 font-bold">❌</button>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setUpdateTaskModal(false)} className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancel</button>
              <button onClick={updateTaskStatus} className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-105 transition-all">Commit Update</button>
            </div>
          </div>
        </div>
      )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

<<<<<<< HEAD
export default MyTasks;
=======
export default TasksTable;
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
