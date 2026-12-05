import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiCheckSquare,
  FiDownload,
  FiEye,
  FiPaperclip,
  FiPlay,
  FiRotateCcw,
  FiSquare,
} from "react-icons/fi";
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

const MyProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workFilter, setWorkFilter] = useState("all");

  const [viewProject, setViewProject] = useState(null);
  const [sessionModal, setSessionModal] = useState({ open: false, type: "", project: null });
  const [sessionDesc, setSessionDesc] = useState("");
  const [sessionFiles, setSessionFiles] = useState([]);
  const [submittingSession, setSubmittingSession] = useState(false);

  const [completeProject, setCompleteProject] = useState(null);
  const [completeDesc, setCompleteDesc] = useState("");
  const [completeFiles, setCompleteFiles] = useState([]);
  const [submittingComplete, setSubmittingComplete] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await api.get("/user/projects");
      setProjects(res.data || []);
    } catch {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useSocket("project:created", fetchProjects);
  useSocket("project:updated", fetchProjects);
  useSocket("project:assigned", fetchProjects);

  const openSessionModal = (project, type) => {
    setSessionDesc("");
    setSessionFiles([]);
    setSessionModal({ open: true, type, project });
  };

  const handleSessionSubmit = async (e) => {
    e.preventDefault();
    if (!sessionDesc.trim()) {
      toast.error("Work update description is required");
      return;
    }

    try {
      setSubmittingSession(true);
      const { type, project } = sessionModal;

      if (type === "START") {
        await api.post("/user/projects/start", {
          project_id: project.project_id,
          description: sessionDesc.trim(),
        });
        toast.success("Work session started!");
      } else {
        const formData = new FormData();
        formData.append("project_id", project.project_id);
        formData.append("description", sessionDesc.trim());
        sessionFiles.forEach((f) => formData.append("attachments", f));
        await api.post("/user/projects/close", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Work session closed!");
      }

      setSessionModal({ open: false, type: "", project: null });
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.error || "Action failed");
    } finally {
      setSubmittingSession(false);
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!completeProject) return;

    const existing = parseAttachments(completeProject.attachments);
    if (completeFiles.length === 0 && existing.length === 0) {
      toast.error("Upload at least one file to mark the project as completed");
      return;
    }

    try {
      setSubmittingComplete(true);
      const formData = new FormData();
      formData.append("description", completeDesc.trim());
      formData.append("existingAttachments", JSON.stringify(existing));
      completeFiles.forEach((f) => formData.append("attachments", f));

      await api.put(`/user/projects/complete/${completeProject.project_id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Project marked as completed!");
      setCompleteProject(null);
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to complete project");
    } finally {
      setSubmittingComplete(false);
    }
  };

  const handleReopen = async (projectId) => {
    try {
      await api.put(`/user/projects/reopen/${projectId}`);
      toast.success("Project reopened");
      fetchProjects();
    } catch {
      toast.error("Failed to reopen project");
    }
  };

  const handleDownloadAll = (projectId) => {
    window.location.href = `${api.defaults.baseURL}/user/projects/download-all/${projectId}`;
    toast.success("Preparing ZIP download...");
  };

  const filtered = projects.filter((p) => {
    if (workFilter === "working") return p.running_status === "STARTED";
    if (workFilter === "not_working") return !p.running_status && p.status !== "COMPLETED";
    return true;
  });

  if (loading) {
    return <LoadingSpinner label="Loading your projects..." />;
  }

  return (
    <div>
      <PageHeader
        title="My Projects"
        subtitle="Start or close work sessions and submit completed project deliverables."
        actions={
          <select
            value={workFilter}
            onChange={(e) => setWorkFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Projects</option>
            <option value="working">Active Work Session</option>
            <option value="not_working">Idle / In Progress</option>
          </select>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState title="No assigned projects" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => {
            const isWorking = project.running_status === "STARTED";
            const isCompleted = project.status === "COMPLETED";

            return (
              <div
                key={project.project_id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div>
                      <h3 className="font-bold text-slate-800">{project.project_name}</h3>
                      <p className="text-xs text-slate-500">{project.company_name}</p>
                    </div>
                    <Badge>{isWorking ? "WORKING" : project.status}</Badge>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 mb-3">
                    {project.description}
                  </p>

                  <div className="text-xs text-slate-500 space-y-1">
                    <div>
                      <span className="font-semibold text-slate-700">Assigned By:</span>{" "}
                      {project.assigned_by_name || "Admin"}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Due Date:</span>{" "}
                      {formatDate(project.due_date)}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setViewProject(project)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <FiEye size={13} /> Details
                  </button>

                  {!isCompleted && !isWorking && (
                    <button
                      type="button"
                      onClick={() => openSessionModal(project, "START")}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <FiPlay size={13} /> Start Work
                    </button>
                  )}

                  {!isCompleted && isWorking && (
                    <button
                      type="button"
                      onClick={() => openSessionModal(project, "STOP")}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <FiSquare size={13} /> Close Session
                    </button>
                  )}

                  {!isCompleted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCompleteProject(project);
                        setCompleteDesc("");
                        setCompleteFiles([]);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <FiCheckSquare size={13} /> Complete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleReopen(project.project_id)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <FiRotateCcw size={13} /> Reopen
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Start / Close Work Session Modal */}
      <Modal
        isOpen={sessionModal.open}
        onClose={() => setSessionModal({ open: false, type: "", project: null })}
        title={
          sessionModal.type === "START"
            ? `Start Work: ${sessionModal.project?.project_name || ""}`
            : `Close Session: ${sessionModal.project?.project_name || ""}`
        }
      >
        <form onSubmit={handleSessionSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Work Update *
            </label>
            <textarea
              rows={3}
              required
              value={sessionDesc}
              onChange={(e) => setSessionDesc(e.target.value)}
              placeholder={
                sessionModal.type === "START"
                  ? "What are you starting to work on?"
                  : "Summarize what you completed in this session..."
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>

          {sessionModal.type === "STOP" && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Session Files (Optional)
              </label>
              <input
                type="file"
                multiple
                onChange={(e) => setSessionFiles(Array.from(e.target.files || []))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSessionModal({ open: false, type: "", project: null })}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingSession}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {submittingSession ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Project Modal */}
      <Modal
        isOpen={Boolean(completeProject)}
        onClose={() => setCompleteProject(null)}
        title={`Complete Project: ${completeProject?.project_name || ""}`}
      >
        <form onSubmit={handleCompleteSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Completion Summary
            </label>
            <textarea
              rows={3}
              value={completeDesc}
              onChange={(e) => setCompleteDesc(e.target.value)}
              placeholder="Final delivery notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Final Deliverable Files
            </label>
            <input
              type="file"
              multiple
              onChange={(e) => setCompleteFiles(Array.from(e.target.files || []))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setCompleteProject(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingComplete}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {submittingComplete ? "Uploading..." : "Mark Completed"}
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
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">Client Email</span>
                <span className="font-semibold">{viewProject.email || "—"}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Client Phone</span>
                <span className="font-semibold">{viewProject.phone || "—"}</span>
              </div>
            </div>
            {parseAttachments(viewProject.attachments).length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-600 uppercase">Files</span>
                  <button
                    type="button"
                    onClick={() => handleDownloadAll(viewProject.project_id)}
                    className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <FiDownload size={13} /> Download ZIP
                  </button>
                </div>
                {parseAttachments(viewProject.attachments).map((fileUrl, idx) => (
                  <a
                    key={idx}
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700"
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

export default MyProjects;
