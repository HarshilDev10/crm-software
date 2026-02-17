import React, { useEffect, useState } from "react";
import { FiEye, FiClock, FiPlay, FiSquare, FiLayers, FiBriefcase, FiUser, FiInfo, FiX, FiCheckSquare, FiRotateCcw, FiUpload, FiDownload } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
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
    setSessionFiles([]);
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

  useSocket("project:assigned", fetchProjects);
  useSocket("project:updated", fetchProjects);
  useSocket("project:deleted", fetchProjects);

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
    if (filePath.startsWith("http")) {
      window.open(filePath, "_blank");
      return;
    }
    const downloadUrl = `${api.defaults.baseURL}/admin/projects/download?path=${encodeURIComponent(filePath)}`;
    window.location.href = downloadUrl;
  };

  const handleDownloadAllAsZIP = (projectId) => {
    if (!projectId) {
      toast.error('No project selected');
      return;
    }
    const downloadUrl = `${api.defaults.baseURL}/admin/projects/download-all/${projectId}`;
    window.location.href = downloadUrl;
    toast.success("Generating ZIP archive...");
  };

  const submitProjectAction = async () => {
    if (actionLoading) return;
    if (!description.trim()) {
      toast.error("Work update is required");
      return;
    }
    setActionLoading(true);
    try {
      if (actionType === "START") {
        await api.post("/user/projects/start", {
          project_id: selectedProject.project_id,
          description,
        });
      } else {
        const formData = new FormData();
        formData.append("project_id", selectedProject.project_id);
        formData.append("description", description);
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
      toast.success(`Project ${actionType === "START" ? "started" : "closed"} successfully`);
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
      setSelectedFiles([]);
      setCompleteDescription("");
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
      selectedFiles.forEach(fileObj => {
        const blob = fileObj.file;
        const finalName = fileObj.newName || fileObj.file.name;
        formData.append("attachments", blob, finalName);
      });
      formData.append("description", completeDescription);
      formData.append("existingAttachments", JSON.stringify(existingFiles));
      await api.put(`/user/projects/complete/${selectedProject.project_id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-project-name": selectedProject.project_name || "project"
        }
      });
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
          <button onClick={() => setWorkFilter("all")} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${workFilter === "all" ? "bg-blue-600 text-white shadow-md shadow-blue-200" : "text-slate-500 hover:bg-slate-50"}`}>All</button>
          <button onClick={() => setWorkFilter("working")} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${workFilter === "working" ? "bg-emerald-600 text-white shadow-md shadow-emerald-100" : "text-slate-500 hover:bg-slate-50"}`}>Running</button>
          <button onClick={() => setWorkFilter("not_working")} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${workFilter === "not_working" ? "bg-rose-600 text-white shadow-md shadow-rose-100" : "text-slate-500 hover:bg-slate-50"}`}>Pending</button>
        </div>
      </div>

      {/* PROJECT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project, index) => (
            <div key={project.project_id} className="glass-card p-6 rounded-2xl border border-slate-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] flex flex-col animate-fadeInUp" style={{ animationDelay: `${index * 0.05}s` }}>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><FiBriefcase size={22} /></div>
                  {project.running_status === "STARTED" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse border border-emerald-100"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Working</span>
                  )}
                  {project.status === "COMPLETED" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100"><FiCheckSquare size={12} /> Final Submit</span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-1 leading-tight">{project.project_name}</h2>
                <p className="text-sm font-medium text-slate-400 mb-6">{project.company_name || "General Project"}</p>
                <div className="space-y-4 mb-8">
                  <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50"><span className="text-slate-400 font-bold uppercase tracking-wider">Assigned By</span><span className="font-bold text-slate-700 flex items-center gap-1"><FiUser size={12} /> {project.assigned_by_name}</span></div>
                  <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50"><span className="text-slate-400 font-bold uppercase tracking-wider">Deadline</span><span className="font-bold text-slate-700 flex items-center gap-1"><FiClock size={12} /> {formatDate(project.due_date)}</span></div>
                </div>
              </div>
              <div className="flex flex-col gap-3 pt-4 italic">
                <button onClick={() => handleDownloadAllAsZIP(project.project_id)} className="w-full py-2.5 bg-blue-50 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all border border-blue-100 shadow-sm"><FiDownload /> Download Project ZIP</button>
                <div className="grid grid-cols-2 gap-2">
                  {project.status === "COMPLETED" ? (
                    <div className="col-span-2 flex flex-col gap-2">
                      <div className="flex items-center justify-center gap-2 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-black uppercase tracking-widest border border-blue-100"><FiCheckSquare /> STATUS: COMPLETED</div>
                      <button disabled={reopenLoading} onClick={() => handleReopen(project.project_id)} className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${reopenLoading ? 'bg-slate-100 text-slate-400' : 'bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white'}`}><FiRotateCcw className={reopenLoading ? 'animate-spin' : ''} /> {reopenLoading ? 'REOPENING...' : 'REOPEN'}</button>
                    </div>
                  ) : (
                    <>
                      <button disabled={project.running_status === "STARTED"} onClick={() => openActionModal(project, "START")} className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${project.running_status === "STARTED" ? "bg-slate-50 text-slate-300" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"}`}><FiPlay /> START</button>
                      <button disabled={project.running_status !== "STARTED"} onClick={() => openActionModal(project, "CLOSE")} className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${project.running_status !== "STARTED" ? "bg-slate-50 text-slate-300" : "bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white"}`}><FiSquare /> STOP</button>
                      <button onClick={() => handleOpenCompleteModal(project)} className="col-span-2 py-3 mt-1 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-200"><FiCheckSquare /> FINAL SUBMIT</button>
                    </>
                  )}
                </div>
                <button onClick={() => openViewModal(project)} className="w-full py-3 bg-slate-50 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-100 transition-all flex items-center justify-center gap-2"><FiEye /> VIEW FULL DETAILS</button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full glass-card p-20 text-center rounded-3xl border border-slate-100 italic text-slate-400">No projects found.</div>
        )}
      </div>

      {/* VIEW MODAL */}
      {viewModal && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-2 sm:px-4 animate-fadeIn">
          <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl p-0 relative overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 p-6 sm:p-8 border-b border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">Project Details</div>
                <button onClick={closeViewModal} className="text-slate-400 hover:text-rose-500"><FiX size={24} /></button>
              </div>
              <h2 className="text-3xl font-black text-slate-800 italic">{selectedProject.project_name}</h2>
              <p className="text-slate-500 font-bold mt-1">{selectedProject.company_name}</p>
            </div>
            <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Assignment Info</label>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400"><FiUser size={20} /></div>
                      <div>
                        <p className="text-xs font-black text-slate-800 leading-none mb-1">{selectedProject.assigned_by_name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{selectedProject.assigned_by_designation}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Project Description</label>
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm italic font-medium whitespace-pre-wrap">{selectedProject.description || "No description."}</div>
              </div>
              <div className="mt-8 flex gap-3 justify-end">
                <button onClick={closeViewModal} className="px-10 py-3 bg-white border border-slate-200 text-slate-800 font-bold rounded-2xl hover:bg-slate-50 shadow-sm">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTION MODAL */}
      {actionModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className={`p-6 sm:p-8 border-b border-slate-100 ${actionType === "START" ? "bg-emerald-50" : "bg-rose-50"}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`text-xl font-bold italic ${actionType === "START" ? "text-emerald-800" : "text-rose-800"}`}>{actionType} PROJECT WORK</h3>
                <button onClick={closeActionModal} className="text-slate-400 hover:text-rose-500"><FiX size={24} /></button>
              </div>
              <p className="text-slate-600 text-sm font-bold">Project: {selectedProject.project_name}</p>
            </div>
            <div className="p-8">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 font-mono italic">Work Update</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-blue-100 text-sm font-medium text-slate-700 resize-none transition-allitalic" placeholder={actionType === 'START' ? "Describe what you are starting..." : "Enter what you have finished..."} />
              <div className="mt-8 flex gap-4">
                <button onClick={closeActionModal} className="flex-1 py-4 font-bold text-slate-500 rounded-2xl hover:bg-slate-50 transition-all">Cancel</button>
                <button disabled={actionLoading} onClick={submitProjectAction} className={`flex-[2] py-4 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all ${actionLoading ? "bg-slate-400" : actionType === "START" ? "bg-emerald-600 shadow-emerald-200" : "bg-rose-600 shadow-rose-200"}`}>{actionLoading ? "Processing..." : `Confirm ${actionType}`}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETE MODAL */}
      {completeModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden animate-scaleUp mx-auto">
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
                <textarea value={completeDescription} onChange={(e) => setCompleteDescription(e.target.value)} rows={3} className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none text-sm font-medium text-slate-700 resize-none" placeholder="Describe final status..." />
              </div>
              <div className="mt-8 flex gap-4">
                <button onClick={() => setCompleteModal(false)} className="flex-1 py-4 font-bold text-slate-500 rounded-2xl hover:bg-slate-50 transition-all">Cancel</button>
                <button disabled={completeLoading} onClick={handleComplete} className={`flex-[2] py-4 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all ${completeLoading ? 'bg-slate-400' : 'bg-blue-600 shadow-blue-200'}`}>{completeLoading ? 'Finalizing...' : 'Completed Project'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProjects;
