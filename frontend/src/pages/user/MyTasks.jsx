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

  useSocket("task:created", fetchTasks);
  useSocket("task:updated", fetchTasks);
  useSocket("task:deleted", fetchTasks);
  useSocket("task:assigned", fetchTasks);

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
    }
  };

  const handleDownload = (fileUrl) => {
    if (fileUrl.startsWith("http")) {
      window.open(fileUrl, "_blank");
      return;
    }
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
    </div>
  );
};

export default MyTasks;
