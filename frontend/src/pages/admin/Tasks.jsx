import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiEdit,
  FiTrash,
  FiPlus,
  FiCalendar,
  FiUser,
  FiSearch,
  FiDownload,
  FiPaperclip,
  FiX
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import ExportToExcel from "../../components/admin/ExportToExcel";

const Tasks = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);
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
  const [searchTerm, setSearchTerm] = useState("");

  const [taskFiles, setTaskFiles] = useState([]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setTaskFiles((prev) => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    const updatedFiles = taskFiles.filter((_, i) => i !== index);
    setTaskFiles(updatedFiles);
  };

  const removeExistingAttachment = (index) => {
    setEditTask(prev => {
      const current = JSON.parse(prev.attachments || "[]");
      const updated = current.filter((_, i) => i !== index);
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
    setTaskFiles([]);
    setErrors({});
    setModal(true);
  };

  const openEditModal = (task) => {
    // Format date for HTML date input (YYYY-MM-DD)
    let formattedDate = "";
    if (task.due_date) {
      const dateObj = new Date(task.due_date);
      if (!isNaN(dateObj)) {
        formattedDate = dateObj.toISOString().split('T')[0];
      }
    }

    // Ensure attachments is handled as a string for the state
    const attachments = typeof task.attachments === 'string' ? task.attachments : JSON.stringify(task.attachments || []);
    setEditTask({ ...task, due_date: formattedDate, attachments });
    setTaskFiles([]);
    setEditModal(true);
    setErrors({});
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

  const handleDownloadFile = (fileData) => {
    let url = "";

    if (typeof fileData === 'string') {
      if (fileData.startsWith('http')) {
        url = fileData;
      } else {
        const filename = fileData.split("/").pop().replace(/^\d+_/, "");
        url = `${api.defaults.baseURL}/tasks/download/${filename}`;
      }
    } else if (fileData && fileData.url) {
      url = fileData.url;
    }

    if (url) {
      window.open(url, "_blank");
    }
  };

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

      await api.post("/tasks/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Task Created Successfully!");
      setModal(false);
      setTaskFiles([]);
      fetchAllData();
    } catch (err) {
      console.log(err);
      toast.error("Failed to Create Task!");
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
      formData.append("existingAttachments", typeof editTask.attachments === 'string' ? editTask.attachments : JSON.stringify(editTask.attachments || []));

      taskFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      await api.put(`/tasks/edit/${editTask.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Task Updated Successfully!");
      setEditModal(false);
      setTaskFiles([]);
      fetchAllData();
    } catch (err) {
      console.log(err);
      toast.error("Failed to Update Task!");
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

  const allTasks = [...todoTasks, ...inProgressData, ...completedTaskData];

  const filteredTasks = allTasks.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.id).includes(searchTerm) ||
      (item.assigned_user_name?.toLowerCase() || "").includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // --- COMPONENTS ---
  const StatCard = ({ icon: Icon, label, value, color, bg }) => (
    <div className="glass-card p-6 rounded-2xl flex items-center gap-5 shadow-sm transition-transform hover:scale-105 duration-300 group border border-slate-100">
      <div className={`p-4 rounded-xl ${bg} text-${color}-600 group-hover:rotate-12 transition-transform shadow-sm`}>
        <Icon size={28} />
      </div>
      <div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{label}</p>
        <h2 className={`text-4xl font-black text-${color}-600 mt-1`}>{value}</h2>
      </div>
    </div>
  );

  const TaskCard = ({ item }) => {
    let files = [];
    try {
      files = typeof item.attachments === 'string' ? JSON.parse(item.attachments || "[]") : (item.attachments || []);
    } catch (e) {
      files = [];
    }

    return (
      <div className={`bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100/60 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden ${activeHighlight == item.id ? 'blink-effect' : ''}`}>
        <div className={`absolute top-0 left-0 w-1.5 h-full ${item.priority === "URGENT" ? "bg-red-500" :
          item.priority === "HIGH" ? "bg-orange-500" :
            item.priority === "MEDIUM" ? "bg-yellow-500" : "bg-blue-500"
          }`} />

        <div className="flex justify-between items-start mb-2 pl-3">
          <h4 className="font-black text-slate-800 line-clamp-1 text-base italic">{item.title}</h4>
          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => openEditModal(item)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <FiEdit size={14} />
            </button>
            <button onClick={() => handleDelete(item.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
              <FiTrash size={14} />
            </button>
          </div>
        </div>

        <p className="text-slate-500 text-[11px] font-medium mb-4 line-clamp-2 pl-3 min-h-[30px] leading-relaxed">{item.description}</p>

        <div className="pl-3 flex flex-wrap gap-2 items-center justify-between mt-auto">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] ${item.priority === "URGENT" ? "bg-red-100 text-red-700 animate-pulse blink" :
              item.priority === "HIGH" ? "bg-orange-100 text-orange-700" :
                item.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" :
                  "bg-blue-100 text-blue-700"
              }`}>
              {item.priority}
            </span>
            {isOverdue(item.due_date) && item.status !== 'COMPLETED' && (
              <span className="px-2 py-1 bg-rose-50 text-rose-600 rounded-lg text-[9px] font-black uppercase tracking-widest animate-bounce">Overdue</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
            <FiCalendar size={12} /> {formatDate(item.due_date)}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-50/80 pl-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
              <FiUser size={12} />
            </div>
            <span className="text-[10px] font-bold text-slate-500 truncate max-w-[100px]">{item.assigned_user_name || "Unassigned"}</span>
          </div>

          {files.length > 0 && (
            <div className="flex gap-1">
              {files.slice(0, 2).map((file, idx) => {
                const rawFileName = typeof file === 'string' ? file.split('/').pop() : 'Attachment';
                const fileName = rawFileName.replace(/^\d+_/, "");
                return (
                  <button
                    key={idx}
                    onClick={() => handleDownloadFile(file)}
                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                    title={fileName}
                  >
                    <FiDownload size={14} />
                  </button>
                );
              })}
              {files.length > 2 && <span className="text-[9px] text-slate-400 font-black flex items-center bg-slate-50 px-1.5 rounded-md border border-slate-100">+{files.length - 2}</span>}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full animate-fadeIn lg:p-4">
      {/* PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent italic tracking-tight">
            Task Forge
          </h1>
          <p className="text-slate-400 mt-1 font-bold text-[10px] uppercase tracking-[0.2em] opacity-80">
            Resource Management & Strategic Allocation.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          <div className="relative w-full sm:w-80 group">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="search"
              placeholder="Search tasks, agents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-medium text-sm"
            />
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <ExportToExcel
              apiUrl="/tasks/export"
              filename="Tasks_Report"
              buttonText="Export"
              className="flex-1 sm:flex-none px-6 py-3 bg-white border border-slate-200 text-slate-600 font-black rounded-2xl shadow-sm hover:bg-slate-50 transition-all text-[11px] uppercase tracking-[0.15em] flex items-center justify-center"
            />
            <button
              onClick={handleOpenAddModal}
              className="flex-1 sm:flex-none px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 font-black text-[11px] uppercase tracking-[0.15em]"
            >
              <FiPlus size={18} /> New Objective
            </button>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 animate-fadeInUp">
        <StatCard icon={FiClipboard} label="Total Intent" value={totalTasks} color="indigo" bg="bg-indigo-50" />
        <StatCard icon={FiClock} label="Operational" value={inProgressTasks} color="blue" bg="bg-blue-50" />
        <StatCard icon={FiCheckCircle} label="Finalized" value={completedTasks} color="emerald" bg="bg-emerald-50" />
        <StatCard icon={FiAlertTriangle} label="Delayed" value={overdueTasks} color="rose" bg="bg-rose-50" />
      </div>

      {/* KANBAN BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10">
        {/* COLUMN 1: TO DO */}
        <div className="flex flex-col gap-4 animate-slideInRight" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between bg-white/40 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/50 shadow-sm">
            <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-300"></span> To Do
            </h3>
            <span className="bg-white px-3 py-1 rounded-xl text-[10px] font-black shadow-sm border border-slate-100">{filteredTasks.filter(t => t.status === 'TO_DO').length}</span>
          </div>
          <div className="flex flex-col gap-4 min-h-[200px] custom-scrollbar">
            {filteredTasks.filter(t => t.status === 'TO_DO').map(item => <TaskCard key={item.id} item={item} />)}
            {filteredTasks.filter(t => t.status === 'TO_DO').length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-300 border-2 border-dashed border-slate-200 rounded-[2rem] bg-slate-50/30">
                <FiClipboard size={32} className="opacity-20 mb-3" />
                <p className="font-black text-[10px] uppercase tracking-widest italic">Awaiting Action</p>
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 2: IN PROGRESS */}
        <div className="flex flex-col gap-4 animate-slideInRight" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between bg-blue-50/40 backdrop-blur-sm p-4 rounded-2xl border border-blue-200/30 shadow-sm">
            <h3 className="font-black text-blue-500 text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Operational
            </h3>
            <span className="bg-white px-3 py-1 rounded-xl text-[10px] font-black shadow-sm text-blue-600 border border-blue-100">{filteredTasks.filter(t => t.status === 'IN_PROGRESS').length}</span>
          </div>
          <div className="flex flex-col gap-4 min-h-[200px]">
            {filteredTasks.filter(t => t.status === 'IN_PROGRESS').map(item => <TaskCard key={item.id} item={item} />)}
            {filteredTasks.filter(t => t.status === 'IN_PROGRESS').length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-blue-200 border-2 border-dashed border-blue-100 rounded-[2rem] bg-blue-50/20">
                <FiClock size={32} className="opacity-20 mb-3" />
                <p className="font-black text-[10px] uppercase tracking-widest italic">No Active Flow</p>
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 3: COMPLETED */}
        <div className="flex flex-col gap-4 animate-slideInRight" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between bg-emerald-50/40 backdrop-blur-sm p-4 rounded-2xl border border-emerald-200/30 shadow-sm">
            <h3 className="font-black text-emerald-500 text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Finalized
            </h3>
            <span className="bg-white px-3 py-1 rounded-xl text-[10px] font-black shadow-sm text-emerald-600 border border-emerald-100">{filteredTasks.filter(t => t.status === 'COMPLETED').length}</span>
          </div>
          <div className="flex flex-col gap-4 min-h-[200px]">
            {filteredTasks.filter(t => t.status === 'COMPLETED').map(item => <TaskCard key={item.id} item={item} />)}
            {filteredTasks.filter(t => t.status === 'COMPLETED').length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-emerald-200 border-2 border-dashed border-emerald-100 rounded-[2rem] bg-emerald-50/20">
                <FiCheckCircle size={32} className="opacity-20 mb-3" />
                <p className="font-black text-[10px] uppercase tracking-widest italic">Mission Outstanding</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODALS */}
      {(modal || editModal) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 animate-fadeIn p-4">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden animate-scaleUp relative border border-white">
            <div className="bg-slate-50/80 px-8 py-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight italic">{editModal ? "Refine Objective" : "New Objective"}</h2>
                <div className="w-8 h-1 bg-blue-500 rounded-full mt-1"></div>
              </div>
              <button
                onClick={() => { setModal(false); setEditModal(false); setEditTask(null); setTaskFiles([]); setErrors({}); }}
                className="p-2.5 bg-white text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all shadow-sm border border-slate-100"
              >
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={editModal ? handleEdit : handleAdd} className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Task Nomenclature</label>
                <input
                  type="text"
                  name="title"
                  value={editModal ? editTask.title : addTask.title}
                  onChange={editModal ? (e) => {
                    const updated = { ...editTask, title: e.target.value };
                    setEditTask(updated);
                    setErrors(validateTaskForm(updated));
                  } : handleChange}
                  className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 ${errors.title ? 'border-rose-100 ring-rose-50' : 'border-transparent'} focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all font-bold text-slate-700 shadow-inner`}
                  placeholder="Objective title..."
                />
                {errors.title && <p className="text-rose-500 text-[9px] font-black mt-2 ml-2 uppercase tracking-widest">{errors.title}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Mission Context</label>
                <textarea
                  name="description"
                  rows="3"
                  value={editModal ? editTask.description : addTask.description}
                  onChange={editModal ? (e) => {
                    const updated = { ...editTask, description: e.target.value };
                    setEditTask(updated);
                    setErrors(validateTaskForm(updated));
                  } : handleChange}
                  className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 ${errors.description ? 'border-rose-100' : 'border-transparent'} focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none resize-none transition-all font-bold text-slate-700 shadow-inner`}
                  placeholder="Detailed context..."
                />
                {errors.description && <p className="text-rose-500 text-[9px] font-black mt-2 ml-2 uppercase tracking-widest">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Operational State</label>
                  <select
                    name="status"
                    value={editModal ? editTask.status : addTask.status}
                    onChange={editModal ? (e) => setEditTask({ ...editTask, status: e.target.value }) : handleChange}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 outline-none font-bold text-slate-700 shadow-inner transition-all"
                  >
                    <option value="TO_DO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Priority Matrix</label>
                  <select
                    name="priority"
                    value={editModal ? editTask.priority : addTask.priority}
                    onChange={editModal ? (e) => setEditTask({ ...editTask, priority: e.target.value }) : handleChange}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 outline-none font-bold text-slate-700 shadow-inner transition-all"
                  >
                    <option value="LOW">Low Efficiency</option>
                    <option value="MEDIUM">Medium Importance</option>
                    <option value="HIGH">High Criticality</option>
                    <option value="URGENT">Atomic/Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Deadline</label>
                  <input
                    type="date"
                    name="due_date"
                    value={editModal ? editTask.due_date : addTask.due_date}
                    onChange={editModal ? (e) => {
                      const updated = { ...editTask, due_date: e.target.value };
                      setEditTask(updated);
                      setErrors(validateTaskForm(updated));
                    } : handleChange}
                    className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 ${errors.due_date ? 'border-rose-100' : 'border-transparent'} focus:bg-white focus:border-blue-500 outline-none transition-all font-bold text-slate-700 shadow-inner`}
                  />
                  {errors.due_date && <p className="text-rose-500 text-[9px] font-black mt-2 ml-2 uppercase tracking-widest">{errors.due_date}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Task Agent</label>
                  <select
                    name="assigned_to"
                    value={editModal ? editTask.assigned_to : addTask.assigned_to}
                    onChange={editModal ? (e) => setEditTask({ ...editTask, assigned_to: e.target.value }) : handleChange}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 outline-none font-bold text-slate-700 shadow-inner transition-all"
                  >
                    <option value="">Awaiting Assignment</option>
                    {users.filter(u => u.role === 'user').map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ATTACHMENTS */}
              <div className="space-y-3 pt-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Intelligence Assets</label>
                <div className="relative group/upload">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="p-8 border-2 border-dashed border-slate-200 rounded-[2rem] bg-slate-50/50 group-hover:bg-white group-hover:border-blue-400 transition-all duration-300 flex flex-col items-center gap-2">
                    <div className="p-3 bg-white rounded-2xl shadow-sm text-slate-400 group-hover:text-blue-500 transition-colors">
                      <FiPaperclip size={20} />
                    </div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Deploy Attachments</p>
                  </div>
                </div>

                {/* NEW FILES LIST */}
                {taskFiles.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 mt-4 animate-fadeIn">
                    {taskFiles.map((file, index) => (
                      <div key={index} className="flex justify-between items-center bg-blue-50/50 px-5 py-3 rounded-2xl border border-blue-100/50 group">
                        <div className="flex items-center gap-3">
                          <FiPaperclip className="text-blue-500" />
                          <span className="text-[11px] font-bold text-blue-700 truncate max-w-[200px]">{file.name}</span>
                        </div>
                        <button type="button" onClick={() => removeFile(index)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><FiTrash size={14} /></button>
                      </div>
                    ))}
                  </div>
                )}

                {/* EXISTING FILES LIST */}
                {editModal && (() => {
                  try {
                    const files = typeof editTask.attachments === 'string' ? JSON.parse(editTask.attachments || "[]") : (editTask.attachments || []);
                    if (files.length === 0) return null;
                    return (
                      <div className="space-y-2 mt-6 animate-fadeIn">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 opacity-60">Active Intelligence</p>
                        {files.map((file, index) => {
                          const raw = typeof file === 'string' ? file.split('/').pop() : 'Attachment';
                          const fileName = raw.replace(/^\d+_/, "");
                          return (
                            <div key={index} className="flex justify-between items-center bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm hover:border-blue-100 transition-all group">
                              <button
                                type="button"
                                onClick={(e) => { e.preventDefault(); handleDownloadFile(file); }}
                                className="flex items-center gap-3 flex-grow text-left"
                              >
                                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                                <span className="text-[11px] font-bold text-slate-600 truncate max-w-[200px] group-hover:text-blue-600 group-hover:underline">
                                  {fileName}
                                </span>
                              </button>
                              <div className="flex gap-2">
                                <button type="button" onClick={() => handleDownloadFile(file)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl transition-all"><FiDownload size={14} /></button>
                                <button type="button" onClick={() => removeExistingAttachment(index)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><FiTrash size={14} /></button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  } catch (e) { return null; }
                })()}
              </div>

              <div className="flex gap-4 pt-6 pb-2">
                <button
                  type="button"
                  onClick={() => { setModal(false); setEditModal(false); setEditTask(null); setTaskFiles([]); setErrors({}); }}
                  className="flex-1 px-8 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-all text-[11px] uppercase tracking-[0.15em] shadow-sm"
                >
                  Terminate
                </button>
                <button
                  type="submit"
                  className="flex-[2] px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 font-black text-[11px] uppercase tracking-[0.15em]"
                >
                  {editModal ? "Sync Intelligence" : "Deploy Objective"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
