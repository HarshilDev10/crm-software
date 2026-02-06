import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiEdit, FiEye, FiSearch, FiClock, FiCheckCircle, FiAlertCircle, FiFilter, FiX, FiLayers, FiTrash, FiDownload, FiPackage } from "react-icons/fi";
import api from "../../utils/RoutingApi";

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
  const [selectedFiles, setSelectedFiles] = useState([]);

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
      const formData = new FormData();
      formData.append("status", statusValue);

      // ✅ Existing attachments (after potential deletions)
      const currentFiles = editTask.file_paths
        ? (typeof editTask.file_paths === 'string' ? editTask.file_paths : JSON.stringify(editTask.file_paths))
        : (typeof editTask.attachments === 'string'
          ? editTask.attachments
          : JSON.stringify(editTask.attachments || []));

      formData.append("existingAttachments", currentFiles);

      // ✅ New files to upload
      selectedFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      await api.put(`/tasks/status/${editTask.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Status and Files Updated!");
      setUpdateTaskModal(false);
      setSelectedFiles([]);
      fetchTasks();
      handleView(editTask.id);
    } catch (err) {
      console.log(err);
      toast.error("Failed to update status");
    }
  };

  const handleDownload = (fileData) => {
    let url = "";

    if (typeof fileData === 'string') {
      if (fileData.startsWith('http')) {
        url = fileData;
      } else {
        const filename = fileData.split("/").pop();
        url = `${api.defaults.baseURL}/tasks/download/${filename}`;
      }
    } else if (fileData && fileData.url) {
      url = fileData.url;
    }

    if (url) {
      window.open(url, "_blank");
    }
  };

  const handleDownloadAll = (taskId) => {
    const downloadUrl = `${api.defaults.baseURL}/tasks/download-all/${taskId}`;
    window.open(downloadUrl, "_blank");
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
                  {(() => {
                    let files = [];
                    try {
                      files = typeof task.file_paths === 'string' ? JSON.parse(task.file_paths || "[]") : (task.file_paths || []);
                    } catch (e) {
                      files = [];
                    }

                    if (files.length === 0) return null;

                    return (
                      <div>
                        <div className="text-[9px] uppercase font-bold text-slate-400 mb-0.5">Files</div>
                        <div className="flex gap-1">
                          {files.slice(0, 3).map((file, i) => (
                            <button key={i} onClick={(e) => { e.stopPropagation(); handleDownload(file); }} className="text-blue-500 hover:text-blue-700">
                              <FiDownload size={14} />
                            </button>
                          ))}
                          {files.length > 3 && <span className="text-[8px] text-slate-400">+{files.length - 3}</span>}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditTask(task); setStatusValue(task.status); setUpdateTaskModal(true); }} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all" title="Edit Status"><FiEdit size={16} /></button>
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
              <th className="p-4 font-semibold text-sm text-center">Files</th>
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
                  <td className="p-4 text-center">
                    {(() => {
                      let files = [];
                      try {
                        files = typeof task.attachments === 'string'
                          ? JSON.parse(task.attachments || "[]")
                          : (task.attachments || []);
                      } catch (e) {
                        files = [];
                      }

                      if (files.length === 0) return <span className="text-slate-300 text-[10px]">-</span>;

                      return (
                        <div className="flex justify-center gap-1 flex-wrap">
                          {files.map((file, idx) => {
                            const fileName = typeof file === 'string' ? file.split('/').pop() : 'Attachment';
                            return (
                              <button
                                key={idx}
                                onClick={() => handleDownload(file)}
                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100 bg-blue-50/30"
                                title={`Download ${fileName}`}
                              >
                                <FiDownload size={14} />
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2">
                      {task.status !== "COMPLETED" && (
                        <button onClick={() => { setEditTask(task); setStatusValue(task.status); setUpdateTaskModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Change Status"><FiEdit size={18} /></button>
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
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-600 leading-relaxed min-h-[150px] whitespace-pre-wrap">
                    {viewTasks.description || "No extensive documentation provided for this task."}
                  </div>
                </div>

                {/* ✅ Task Attachments - Individual & Download All */}
                {(() => {
                  let files = [];
                  try {
                    files = typeof viewTasks.attachments === 'string'
                      ? JSON.parse(viewTasks.attachments || "[]")
                      : (viewTasks.attachments || []);
                  } catch (e) {
                    files = [];
                  }

                  if (files.length === 0) return null;

                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Task Attachments</label>
                        <button
                          onClick={() => handleDownloadAll(viewTasks.id)}
                          className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-xs font-bold"
                        >
                          <FiDownload size={14} /> Download All (ZIP)
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {files.map((file, idx) => {
                          const fileName = typeof file === 'string' ? file.split('/').pop() : 'Attachment';
                          return (
                            <button
                              key={idx}
                              onClick={() => handleDownload(file)}
                              className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                  <FiDownload />
                                </div>
                                <div className="text-left">
                                  <p className="text-xs font-bold text-slate-700 truncate max-w-[150px]">{fileName}</p>
                                  <p className="text-[10px] text-slate-400 uppercase">Download File</p>
                                </div>
                              </div>
                              <FiDownload className="text-slate-300 group-hover:text-blue-500" />
                            </button>
                          );
                        })}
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
              <label className="text-xs font-bold text-slate-400 uppercase block mb-2">Target Phase</label>
              <select value={statusValue} onChange={(e) => setStatusValue(e.target.value)} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100">
                <option value="">Select Phase...</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Mark as Completed</option>
              </select>

              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Attach New Files</label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setSelectedFiles(prev => [...prev, ...Array.from(e.target.files)])}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all border border-slate-200 rounded-xl p-2 bg-slate-50"
                  />
                </div>

                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase italic">To be uploaded:</p>
                    <div className="space-y-1">
                      {selectedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-blue-50/50 rounded-lg border border-blue-100">
                          <span className="text-[10px] font-bold text-blue-700 truncate max-w-[200px]">{file.name}</span>
                          <button onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700"><FiX size={14} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(() => {
                  let files = [];
                  try {
                    files = typeof editTask.attachments === 'string' ? JSON.parse(editTask.attachments || "[]") : (editTask.attachments || []);
                  } catch (e) {
                    files = [];
                  }

                  if (files.length === 0) return null;

                  return (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Existing Files (Click X to remove)</label>
                      <div className="space-y-1">
                        {files.map((file, idx) => {
                          const fileName = typeof file === 'string' ? file.split('/').pop() : 'Attachment';
                          return (
                            <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200 group">
                              <span className="text-[10px] font-bold text-slate-600 truncate max-w-[200px]">
                                {fileName}
                              </span>
                              <div className="flex gap-2">
                                <button onClick={() => handleDownload(file)} className="text-blue-500 hover:text-blue-700 opacity-0 group-hover:opacity-100 transition-opacity"><FiDownload size={14} /></button>
                                <button
                                  onClick={() => {
                                    const remaining = files.filter((_, i) => i !== idx);
                                    setEditTask({ ...editTask, attachments: JSON.stringify(remaining) });
                                  }}
                                  className="text-rose-400 hover:text-rose-600"
                                >
                                  <FiX size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setUpdateTaskModal(false)}
                className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-100 transition-all text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!statusValue) {
                    toast.error("Please select a status phase!");
                    return;
                  }
                  updateTaskStatus();
                }}
                className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-105 transition-all text-sm sm:text-base"
              >
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksTable;
