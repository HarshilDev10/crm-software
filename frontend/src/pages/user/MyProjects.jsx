import React, { useEffect, useState } from "react";
import { FiEye, FiClock, FiPlay, FiSquare, FiLayers, FiBriefcase, FiUser, FiInfo, FiX, FiCheckSquare, FiRotateCcw, FiUpload, FiDownload } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";

const MyProjects = () => {
  const [projects, setProjects] = useState([]);
  const [viewModal, setViewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [actionModal, setActionModal] = useState(false);
  const [actionType, setActionType] = useState("");
  const [description, setDescription] = useState("");
  const [workFilter, setWorkFilter] = useState("all");
  const [completeModal, setCompleteModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [sessionFiles, setSessionFiles] = useState([]);
  const [existingFiles, setExistingFiles] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [completeLoading, setCompleteLoading] = useState(false);
  const [reopenLoading, setReopenLoading] = useState(false);
  const [completeDescription, setCompleteDescription] = useState("");

  const openViewModal = (project) => {
    setSelectedProject(project);
    setViewModal(true);
  };

  const closeViewModal = () => {
    setSelectedProject(null);
    setViewModal(false);
  };

  const openActionModal = (project, type) => {
    setSelectedProject(project);
    setActionType(type);
    setDescription("");
    setSessionFiles([]);   // VERY IMPORTANT
    setActionModal(true);
  };


  const closeActionModal = () => {
    setActionModal(false);
    setSelectedProject(null);
    fetchProjects();
  };

  const fetchProjects = async () => {
    try {
      const res = await api.get("/user/projects");
      setProjects(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    if (workFilter === "working") return project.running_status === "STARTED";
    if (workFilter === "not_working") return project.running_status === null;
    return true;
  });

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleDownloadFile = (filePath) => {
    if (!filePath) return;
    const downloadUrl = `${api.defaults.baseURL}/admin/projects/download?path=${encodeURIComponent(filePath)}`;
    window.location.href = downloadUrl;
  };

  const handleDownloadAllAsZIP = (projectId) => {
    const downloadUrl = `${api.defaults.baseURL}/user/projects/download-all/${projectId}`;
    window.location.href = downloadUrl;
    toast.success("Generating ZIP archive...");
  };
  const submitProjectAction = async () => {
    if (actionLoading) return;

    // description required for both START and STOP
    if (!description.trim()) {
      toast.error("Work update is required");
      return;
    }

    setActionLoading(true);

    try {
      // ================= START =================
      if (actionType === "START") {
        await api.post("/user/projects/start", {
          project_id: selectedProject.project_id,
          description,
        });
      }

      // ================= STOP =================
      else {
        const formData = new FormData();
        formData.append("project_id", selectedProject.project_id);
        formData.append("description", description);

        // attach session files
        sessionFiles.forEach((file) => {
          formData.append("attachments", file);
        });

        await api.post("/user/projects/close", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            "x-project-name": selectedProject.project_name || "project",
          },
        });
      }

      toast.success(
        `Project ${actionType === "START" ? "started" : "closed"} successfully`
      );

      closeActionModal();
      fetchProjects();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Action failed");
    } finally {
      setActionLoading(false);
    }
  };


  const handleOpenCompleteModal = (project) => {
    setSelectedProject(project);
    try {
      const attachments = project.file_paths
        ? JSON.parse(project.file_paths || "[]")
        : (typeof project.attachments === 'string'
          ? JSON.parse(project.attachments || "[]")
          : (project.attachments || []));
      setExistingFiles(attachments);
      setSelectedFiles([]); // Reset selected files
      setCompleteDescription(""); // Reset description
    } catch (e) {
      setExistingFiles([]);
    }
    setCompleteModal(true);
  };

  const handleComplete = async () => {
    if (completeLoading) return;

    if (selectedFiles.length === 0 && existingFiles.length === 0) {
      toast.error("Upload at least one file");
      return;
    }

    if (!completeDescription.trim()) {
      toast.error("Completion description is required");
      return;
    }

    setCompleteLoading(true);

    try {
      const formData = new FormData();

      selectedFiles.forEach(file =>
        formData.append("attachments", file)
      );

      formData.append("description", completeDescription);
      formData.append(
        "existingAttachments",
        JSON.stringify(existingFiles)
      );

      await api.put(
        `/user/projects/complete/${selectedProject.project_id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            "x-project-name": selectedProject.project_name || "project"
          }
        }
      );

      toast.success("Project completed!");
      setCompleteModal(false);
      fetchProjects();
    } catch (err) {
      console.error(err);
      toast.error("Completion failed");
    } finally {
      setCompleteLoading(false);
    }
  };

  const handleReopen = async (projectId) => {
    if (reopenLoading) return;
    setReopenLoading(true);
    try {
      await api.put(`/user/projects/reopen/${projectId}`);
      toast.success("Project reopened successfully");
      fetchProjects();
      if (viewModal) setViewModal(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to reopen project");
    } finally {
      setReopenLoading(false);
    }
  };

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            My Projects
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Keep track of your assigned projects and current status.</p>
        </div>

        <div className="flex p-1.5 bg-white border border-slate-100 rounded-2xl shadow-sm self-start">
          <button
            onClick={() => setWorkFilter("all")}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${workFilter === "all" ? "bg-blue-600 text-white shadow-md shadow-blue-200" : "text-slate-500 hover:bg-slate-50"}`}
          >
            All
          </button>
          <button
            onClick={() => setWorkFilter("working")}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${workFilter === "working" ? "bg-emerald-600 text-white shadow-md shadow-emerald-100" : "text-slate-500 hover:bg-slate-50"}`}
          >
            Running
          </button>
          <button
            onClick={() => setWorkFilter("not_working")}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${workFilter === "not_working" ? "bg-rose-600 text-white shadow-md shadow-rose-100" : "text-slate-500 hover:bg-slate-50"}`}
          >
            Pending
          </button>
        </div>
      </div>

      {/* PROJECT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project, index) => (
            <div
              key={project.project_id}
              className="glass-card p-6 rounded-2xl border border-slate-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] flex flex-col animate-fadeInUp"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <FiBriefcase size={22} />
                  </div>
                  {project.running_status === "STARTED" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse border border-emerald-100">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Working
                    </span>
                  )}
                  {project.status === "COMPLETED" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                      <FiCheckSquare size={12} /> Final Submit
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-slate-800 mb-1 leading-tight">{project.project_name}</h2>
                <p className="text-sm font-medium text-slate-400 mb-6">{project.company_name || "General Project"}</p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Assigned By</span>
                    <span className="font-bold text-slate-700 flex items-center gap-1"><FiUser size={12} /> {project.assigned_by_name}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Deadline</span>
                    <span className="font-bold text-slate-700 flex items-center gap-1"><FiClock size={12} /> {formatDate(project.due_date)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Source</span>
                    <span className="font-bold text-slate-700">{project.source || "System"}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <div className="grid grid-cols-2 gap-2">
                  {project.status === "COMPLETED" ? (
                    <div className="col-span-2 flex flex-col gap-2">
                      <div className="flex items-center justify-center gap-2 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-black uppercase tracking-widest border border-blue-100">
                        <FiCheckSquare /> STATUS: COMPLETED
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          disabled={reopenLoading}
                          onClick={() => handleReopen(project.project_id)}
                          className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm group ${reopenLoading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white'}`}
                        >
                          <FiRotateCcw className={`transition-transform duration-500 ${reopenLoading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
                          {reopenLoading ? 'REOPENING...' : 'REOPEN'}
                        </button>

                        <button
                          onClick={() => {
                            const files = project.file_paths
                              ? JSON.parse(project.file_paths || "[]")
                              : (typeof project.attachments === 'string'
                                ? JSON.parse(project.attachments || "[]")
                                : (project.attachments || []));
                            if (files.length > 0) {
                              handleDownloadFile(files[files.length - 1]);
                            } else {
                              toast.error("No final file found");
                            }
                          }}
                          className="py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                        >
                          <FiDownload /> DOWNLOAD FINAL
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        disabled={project.running_status === "STARTED"}
                        onClick={() => openActionModal(project, "START")}
                        className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${project.running_status === "STARTED" ? "bg-slate-50 text-slate-300 cursor-not-allowed" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"}`}
                      >
                        <FiPlay /> START
                      </button>
                      <button
                        disabled={project.running_status !== "STARTED"}
                        onClick={() => openActionModal(project, "CLOSE")}
                        className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${project.running_status !== "STARTED" ? "bg-slate-50 text-slate-300 cursor-not-allowed" : "bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white"}`}
                      >
                        <FiSquare /> STOP
                      </button>
                      <button
                        onClick={() => handleOpenCompleteModal(project)}
                        className="col-span-2 py-3 mt-1 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-blue-200"
                      >
                        <FiCheckSquare /> FINAL SUBMIT
                      </button>
                    </>
                  )}
                </div>
                <button onClick={() => openViewModal(project)} className="w-full py-3 bg-slate-50 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-100 transition-all flex items-center justify-center gap-2">
                  <FiEye /> VIEW FULL DETAILS
                </button>
                <button
                  onClick={() => handleDownloadAllAsZIP(project.project_id)}
                  className="w-full py-3 bg-blue-50 text-blue-600 font-bold rounded-xl text-xs hover:bg-blue-600 hover:text-white transition-all border border-blue-100 flex items-center justify-center gap-2"
                >
                  <FiDownload /> DOWNLOAD ALL FILES
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full glass-card p-20 text-center rounded-3xl border border-slate-100 italic text-slate-400">
            No projects found.
          </div>
        )}
      </div>
      {/* VIEW MODAL */}
      {
        viewModal && selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-2 sm:px-4 animate-fadeIn">
            <div className="bg-white w-full max-w-2xl rounded-2xl sm:rounded-[2rem] shadow-2xl p-0 relative overflow-hidden animate-scaleUp mx-auto">
              <div className="bg-slate-50 p-6 sm:p-8 border-b border-slate-100">
                <div className="flex justify-between items-start mb-4">
                  <div className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">Project Details</div>
                  <button onClick={closeViewModal} className="text-slate-400 hover:text-rose-500 transition-colors"><FiX size={24} /></button>
                </div>
                <h2 className="text-3xl font-black text-slate-800 italic">{selectedProject.project_name}</h2>
                <p className="text-slate-500 font-bold mt-1">{selectedProject.company_name}</p>
              </div>

              <div className="p-4 sm:p-8 max-h-[60vh] sm:max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-2 gap-8 mb-8">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Assignment Info</label>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400"><FiUser size={20} /></div>
                        <div>
                          <p className="text-xs font-black text-slate-800 leading-none mb-1">{selectedProject.assigned_by_name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{selectedProject.assigned_by_designation}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400"><FiClock size={20} /></div>
                        <div>
                          <p className="text-xs font-black text-slate-800 leading-none mb-1">{formatDate(selectedProject.due_date)}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Project Deadline</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Other Details</label>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400"><FiInfo size={20} /></div>
                        <div>
                          <p className="text-xs font-black text-slate-800 leading-none mb-1 font-mono uppercase">{selectedProject.source || "INTERNAL"}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Lead Source</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Project Description</label>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-600 leading-relaxed font-medium whitespace-pre-wrap min-h-[120px]">
                    {selectedProject.description || "No description provided for this project."}
                  </div>
                </div>

                {/* ATTACHMENTS SECTION */}
                <div className="mt-8">
                  {(() => {
                    const filePaths = selectedProject.file_paths
                      ? JSON.parse(selectedProject.file_paths || "[]")
                      : (typeof selectedProject.attachments === 'string'
                        ? JSON.parse(selectedProject.attachments || "[]")
                        : (selectedProject.attachments || []));

                    if (filePaths.length === 0) return null;

                    return (
                      <>
                        <div className="flex items-center justify-between mb-4">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Project Attachments ({filePaths.length})</label>
                          <button
                            onClick={() => handleDownloadAllAsZIP(selectedProject.project_id)}
                            className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100 hover:bg-blue-600 hover:text-white transition-all transform active:scale-95"
                          >
                            Download All
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {filePaths.map((path, idx) => {
                            const isFinal = selectedProject.status === 'COMPLETED' && idx === filePaths.length - 1;
                            return (
                              <button
                                key={idx}
                                onClick={() => handleDownloadFile(path)}
                                className={`flex items-center justify-between p-4 rounded-2xl border transition-all group relative overflow-hidden ${isFinal
                                  ? "bg-emerald-50 border-emerald-200 hover:border-emerald-400 hover:shadow-lg"
                                  : "bg-white border-slate-200 hover:border-blue-400 hover:shadow-md"
                                  }`}
                              >
                                <div className="flex items-center gap-3 relative z-10">
                                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isFinal ? "bg-white text-emerald-600 shadow-sm" : "bg-blue-50 text-blue-600"
                                    }`}>
                                    <FiDownload size={20} />
                                  </div>
                                  <div className="text-left">
                                    <p className="text-[10px] font-black text-slate-800 line-clamp-1 max-w-[120px]">{path.split('/').pop()}</p>
                                    <p className={`text-[10px] font-bold uppercase tracking-widest ${isFinal ? "text-emerald-500" : "text-slate-400"}`}>
                                      {isFinal ? "Final Version" : "Attachment"}
                                    </p>
                                  </div>
                                </div>
                                <FiDownload className={`relative z-10 transition-colors ${isFinal ? "text-emerald-200 group-hover:text-emerald-500" : "text-slate-200 group-hover:text-blue-500"}`} size={16} />
                              </button>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-between">
                <div className="flex gap-2 w-full sm:w-auto">
                  {selectedProject.status === "COMPLETED" ? (
                    <button
                      disabled={reopenLoading}
                      onClick={() => { handleReopen(selectedProject.project_id); setViewModal(false); }}
                      className={`px-6 py-3 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center gap-2 ${reopenLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700 shadow-orange-200'}`}
                    >
                      <FiRotateCcw className={reopenLoading ? 'animate-spin' : ''} /> {reopenLoading ? 'Processing...' : 'Reopen Project'}
                    </button>
                  ) : (
                    <button
                      disabled={actionLoading}
                      onClick={() => {
                        const p = selectedProject;
                        setViewModal(false);
                        setViewModal(false);
                        requestAnimationFrame(() => handleOpenCompleteModal(p));
                      }}
                      className="px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2"
                    >
                      <FiCheckSquare /> Submit Project
                    </button>
                  )}
                </div>
                <button onClick={closeViewModal} className="px-10 py-3 bg-white border border-slate-200 text-slate-800 font-bold rounded-2xl hover:bg-slate-50 transition-all shadow-sm">Close</button>
              </div>
            </div>
          </div>
        )
      }

      {/* ACTION MODAL */}
      {
        actionModal && selectedProject && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
            <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-[2rem] shadow-2xl overflow-hidden animate-scaleUp mx-auto">
              <div
                className={`p-6 sm:p-8 border-b border-slate-100 ${actionType === "START" ? "bg-emerald-50" : "bg-rose-50"
                  }`}
              >

                <div className="flex justify-between items-center mb-4">
                  <h3
                    className={`text-xl font-bold italic tracking-tighter ${actionType === "START" ? "text-emerald-800" : "text-rose-800"
                      }`}
                  >
                    {actionType} PROJECT WORK
                  </h3>

                  <button onClick={closeActionModal} className="text-slate-400 hover:text-rose-500"><FiX size={24} /></button>
                </div>
                <p className="text-slate-600 text-sm font-bold">Project: {selectedProject.project_name}</p>
              </div>

              <div className="p-8">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1">Work Update</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-blue-100 text-sm font-medium text-slate-700 resize-none transition-all"
                  placeholder={








                    actionType === 'START' ? "Describe what you are starting..." : "Enter what you have finished..."}
                />

                {








                  actionType === "CLOSE" && (
                    <div className="mt-6">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1">Upload Session File (Max 1)</label>
                      <div className="relative group/session-upload">
                        <input
                          type="file"
                          onChange={(e) => setSessionFiles(Array.from(e.target.files).slice(0, 1))}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="p-6 border-2 border-dashed border-slate-200 rounded-[1.5rem] bg-slate-50 group-hover/session-upload:border-rose-400 group-hover/session-upload:bg-rose-50 transition-all flex flex-col items-center gap-2">
                          <div className="p-3 bg-white rounded-xl text-slate-400 group-hover/session-upload:text-rose-500 shadow-sm transition-all">
                            <FiUpload size={24} />
                          </div>
                          <p className="text-xs font-bold text-slate-600 italic">Click to add session files</p>
                        </div>
                      </div>

                      {sessionFiles.length > 0 && (
                        <div className="mt-4 space-y-1">
                          {sessionFiles.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 border border-slate-100 rounded-lg">
                              <span className="text-[10px] font-bold text-slate-600 truncate max-w-[150px]">{file.name}</span>
                              <button onClick={() => setSessionFiles(prev => prev.filter((_, i) => i !== idx))} className="text-rose-500"><FiX size={12} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                <div className="mt-8 flex gap-4">
                  <button
                    onClick={closeActionModal}
                    className="flex-1 py-4 font-bold text-slate-500 rounded-2xl hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>

                  <button
                    disabled={actionLoading}
                    onClick={submitProjectAction}
                    className={`flex-[2] py-4 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 ${actionLoading
                      ? "bg-slate-400 cursor-not-allowed"
                      : actionType === "START"
                        ? "bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700"
                        : "bg-rose-600 shadow-rose-200 hover:bg-rose-700"
                      }`}
                  >
                    {actionLoading && <FiClock className="animate-spin" />}
                    {actionLoading ? "Processing..." : `Confirm ${actionType}`}
                  </button>
                </div>

              </div>
            </div>
          </div>
        )
      }

      {/* COMPLETE MODAL */}
      {
        completeModal && selectedProject && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
            <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-[2rem] shadow-2xl overflow-hidden animate-scaleUp mx-auto">
              <div className="p-6 sm:p-8 border-b border-slate-100 bg-blue-50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold italic tracking-tighter text-blue-800 uppercase">Complete Project</h3>
                  <button onClick={() => setCompleteModal(false)} className="text-slate-400 hover:text-rose-500"><FiX size={24} /></button>
                </div>
                <p className="text-slate-600 text-sm font-bold">Project: {selectedProject.project_name}</p>
              </div>

              <div className="p-8">
                <div className="mb-6">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1">Completion Description</label>
                  <textarea
                    value={completeDescription}
                    onChange={(e) => setCompleteDescription(e.target.value)}
                    rows={3}
                    className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-blue-100 text-sm font-medium text-slate-700 resize-none transition-all"
                    placeholder="Describe the final status of this project..."
                  />
                </div>

                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4 ml-1">Upload Project File (Max 1)</label>

                <div className="relative group/upload">
                  <input
                    type="file"
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files).slice(0, 1))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="p-10 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50 group-hover/upload:border-blue-400 group-hover/upload:bg-blue-50 transition-all flex flex-col items-center gap-3">
                    <div className="p-4 bg-white rounded-2xl text-slate-400 group-hover/upload:text-blue-500 shadow-sm transition-all">
                      <FiUpload size={32} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-600">Click or drag to upload</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Files will be stored securely</p>
                    </div>
                  </div>
                </div>

                {selectedFiles.length > 0 && (
                  <div className="mt-6 space-y-2">
                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest ml-1">New Files ({selectedFiles.length})</p>
                    <div className="max-h-32 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                      {selectedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl">
                          <span className="text-xs font-bold text-slate-600 truncate max-w-[200px]">{file.name}</span>
                          <button onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))} className="text-rose-500 hover:rotate-90 transition-transform"><FiX size={14} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {existingFiles.length > 0 && (
                  <div className="mt-6 space-y-2">
                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Existing Files ({existingFiles.length})</p>
                    <div className="max-h-32 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                      {existingFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-emerald-50/30 border border-emerald-100 rounded-xl">
                          <span className="text-xs font-bold text-slate-600 truncate max-w-[200px]">{file}</span>
                          <button onClick={() => setExistingFiles(prev => prev.filter((_, i) => i !== idx))} className="text-rose-500 hover:rotate-90 transition-transform"><FiX size={14} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex gap-4">
                  <button onClick={() => setCompleteModal(false)} className="flex-1 py-4 font-bold text-slate-500 rounded-2xl hover:bg-slate-50 transition-all">Cancel</button>
                  <button
                    disabled={completeLoading}
                    onClick={handleComplete}
                    className={`flex-[2] py-4 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 ${completeLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 shadow-blue-200 hover:bg-blue-700'}`}
                  >
                    {completeLoading && <FiClock className="animate-spin" />}
                    {completeLoading ? 'Finalizing...' : 'Completed Project'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default MyProjects;
