<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiDownload, FiEye, FiMessageSquare, FiSearch } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import { formatDateTime } from "../../utils/formatters";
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

const Report = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");

  const [viewReport, setViewReport] = useState(null);
  const [notifyReport, setNotifyReport] = useState(null);
  const [notifyForm, setNotifyForm] = useState({ title: "", message: "" });
  const [sending, setSending] = useState(false);

  const fetchReports = useCallback(async () => {
    try {
      const res = await api.get("/project-reports");
      setReports(res.data || []);
    } catch {
      toast.error("Failed to load project reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!notifyReport || !notifyForm.title.trim() || !notifyForm.message.trim()) {
      toast.error("Title and message are required");
      return;
    }

    try {
      setSending(true);
      await api.post("/notifications/project-report", {
        report_id: notifyReport.report_id,
        title: notifyForm.title.trim(),
        message: notifyForm.message.trim(),
      });
      toast.success("Feedback notification sent!");
      setNotifyReport(null);
      setNotifyForm({ title: "", message: "" });
    } catch {
      toast.error("Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  const handleDownloadFiles = (reportId) => {
    window.location.href = `${api.defaults.baseURL}/admin/reports/download/${reportId}`;
    toast.success("Preparing download...");
  };

  const filtered = reports.filter((item) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      String(item.project_id).includes(query) ||
      (item.project_name || "").toLowerCase().includes(query) ||
      (item.user_name || "").toLowerCase().includes(query);

    const matchesStatus = statusFilter === "all" || item.report_status === statusFilter;
    const matchesDate =
      !selectedDate ||
      (item.started_at && new Date(item.started_at).toISOString().split("T")[0] === selectedDate);
=======
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiSearch, FiFileText, FiCalendar, FiClock, FiCheckCircle, FiXCircle, FiEye, FiMessageSquare, FiX, FiDownload } from "react-icons/fi";
import api from "../../utils/RoutingApi";

const Reports = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const getToday = () => new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [modal, setModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [form, setForm] = useState({
    title: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [viewModal, setViewModal] = useState(false);
  const [viewReport, setViewReport] = useState(null);

  const openViewModal = (report) => {
    setViewReport(report);
    setViewModal(true);
  };

  const closeViewModal = () => {
    setViewModal(false);
    setViewReport(null);
  };

  /* ================= FETCH PROJECT REPORTS ================= */

  const fetchReports = async () => {
    try {
      const res = await api.get("/project-reports");
      setReports(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    if (reports.length > 0) {
      console.log("Sample report row:", reports[0]);
    }
  }, [reports]);

  /* ================= FILTER LOGIC ================= */

  const filteredReports = reports.filter((item) => {
    const matchesSearch =
      String(item.project_id).includes(searchTerm) ||
      item.project_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ? true : item.report_status === statusFilter;

    const matchesDate =
      selectedDate === ""
        ? true
        : new Date(item.started_at).toISOString().split("T")[0] === selectedDate;
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

    return matchesSearch && matchesStatus && matchesDate;
  });

<<<<<<< HEAD
  if (loading) {
    return <LoadingSpinner label="Loading project reports..." />;
  }

  return (
    <div>
      <PageHeader
        title="Project Reports"
        subtitle="Review employee work logs, session deliverables, and send feedback."
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-3 justify-between">
        <div className="relative w-full lg:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search project or employee..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
=======
  /* ================= FORMAT DATE ================= */

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  /* ================= SEND NOTIFICATION ================= */
  const validateForm = () => {
    let newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.message.trim()) newErrors.message = "Message is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!selectedReport) return;
    if (!validateForm()) {
      toast.error("Please fill required fields");
      return;
    }

    try {
      await api.post(
        "/notifications/project-report",
        {
          report_id: selectedReport.report_id,
          title: form.title,
          message: form.message,
        },
        { withCredentials: true }
      );

      toast.success("Update request sent");
      setModal(false);
      setSelectedReport(null);
      setForm({ title: "", message: "" });
      setErrors({});
    } catch (err) {
      console.error(err.response?.data || err.message);
      toast.error("Failed to send update request");
    }
  };

  const handleDownloadProjectFile = (filePath) => {
    const downloadUrl = `${api.defaults.baseURL}/admin/projects/download?path=${encodeURIComponent(filePath)}`;
    window.location.href = downloadUrl;
  };


  const handleDownloadAllFilesAsZIP = (reportId) => {
    if (!reportId) {
      toast.error("No report selected");
      return;
    }

    const downloadUrl = `${api.defaults.baseURL}/admin/reports/download/${reportId}`;
    window.location.href = downloadUrl;
    toast.success("Generating ZIP archive...");
  };



  return (
    <div className="w-full h-full animate-fadeIn">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Project Reports
        </h1>
        <p className="text-slate-500 mt-1 font-medium">
          View and analyze project working logs and status updates.
        </p>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="relative w-full lg:w-96">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
          <input
            type="search"
            placeholder="Search by project name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
<<<<<<< HEAD
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
=======
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          >
            <option value="all">All Status</option>
            <option value="WORKING">Working</option>
            <option value="CLOSED">Closed</option>
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
<<<<<<< HEAD
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
=======
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium cursor-pointer"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          />
        </div>
      </div>

<<<<<<< HEAD
      {filtered.length === 0 ? (
        <EmptyState title="No project reports found" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filtered.map((item) => (
              <div key={item.report_id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">{item.project_name}</h3>
                    <p className="text-xs text-slate-500">By {item.user_name}</p>
                  </div>
                  <Badge>{item.report_status}</Badge>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>Started: {formatDateTime(item.started_at)}</div>
                  <div>Closed: {formatDateTime(item.closed_at)}</div>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setViewReport(item)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    View
                  </button>
                  {item.report_status === "CLOSED" && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotifyReport(item);
                        setNotifyForm({ title: item.project_name, message: "" });
                      }}
                      className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                    >
                      Notify
                    </button>
                  )}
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
                    <th className="p-4">Employee</th>
                    <th className="p-4">Started</th>
                    <th className="p-4">Closed</th>
                    <th className="p-4 text-center">Session</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => {
                    const files = parseAttachments(item.attachments);
                    return (
                      <tr key={item.report_id} className="hover:bg-slate-50/70">
                        <td className="p-4">
                          <div className="font-semibold text-slate-800">{item.project_name}</div>
                          <div className="text-xs text-slate-400">#{item.project_id}</div>
                        </td>
                        <td className="p-4 text-slate-700">{item.user_name}</td>
                        <td className="p-4 text-xs text-slate-600">
                          {formatDateTime(item.started_at)}
                        </td>
                        <td className="p-4 text-xs text-slate-600">
                          {formatDateTime(item.closed_at)}
                        </td>
                        <td className="p-4 text-center">
                          <Badge>{item.report_status}</Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewReport(item)}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                              title="View Session"
                            >
                              <FiEye size={16} />
                            </button>
                            {files.length > 0 && (
                              <button
                                type="button"
                                onClick={() => handleDownloadFiles(item.report_id)}
                                className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                                title="Download Attachments"
                              >
                                <FiDownload size={16} />
                              </button>
                            )}
                            {item.report_status === "CLOSED" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setNotifyReport(item);
                                  setNotifyForm({ title: item.project_name, message: "" });
                                }}
                                className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                                title="Send Feedback Notification"
                              >
                                <FiMessageSquare size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* View Report Modal */}
      <Modal
        isOpen={Boolean(viewReport)}
        onClose={() => setViewReport(null)}
        title={viewReport?.project_name || "Session Report"}
        subtitle={viewReport ? `Submitted by ${viewReport.user_name}` : ""}
      >
        {viewReport && (
          <div className="space-y-4 text-sm">
            <div className="flex gap-2">
              <Badge>{viewReport.report_status}</Badge>
              <Badge>{viewReport.project_status}</Badge>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                Start Description
              </p>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                {viewReport.start_description || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                Close Description
              </p>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                {viewReport.close_description || "Session still active"}
              </p>
            </div>
            {parseAttachments(viewReport.attachments).length > 0 && (
              <button
                type="button"
                onClick={() => handleDownloadFiles(viewReport.report_id)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                <FiDownload size={14} /> Download Session Files
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Send Notification Modal */}
      <Modal
        isOpen={Boolean(notifyReport)}
        onClose={() => setNotifyReport(null)}
        title="Send Feedback Notification"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSendNotification} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Title
            </label>
            <input
              type="text"
              required
              value={notifyForm.title}
              onChange={(e) => setNotifyForm({ ...notifyForm, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Message
            </label>
            <textarea
              rows={3}
              required
              value={notifyForm.message}
              onChange={(e) => setNotifyForm({ ...notifyForm, message: e.target.value })}
              placeholder="Write feedback or request an update..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setNotifyReport(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </Modal>
=======
      {/* ================= MOBILE CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
        {filteredReports.map((item, index) => (
          <div
            key={item.report_id}
            className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm animate-fadeInUp flex flex-col gap-4"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                  <FiFileText size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 line-clamp-1">{item.project_name}</h3>
                  <div className="flex gap-1.5 mt-0.5">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">#{item.project_id}</p>
                    {item.project_status === 'COMPLETED' && (
                      <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-tighter">Completed</span>
                    )}
                  </div>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${item.report_status === "WORKING"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-400"
                  }`}
              >
                {item.report_status}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Assigned Employee</p>
              <p className="text-sm font-bold text-slate-700">{item.user_name}</p>
            </div>

            <div className="grid grid-cols-1 gap-2 text-[11px] font-bold text-slate-500 mb-2 px-1">
              <div className="flex items-center justify-between py-1 border-b border-slate-50">
                <span className="flex items-center gap-1.5"><FiClock className="text-emerald-500" /> Start:</span>
                <span className="text-slate-700">{formatDateTime(item.started_at)}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="flex items-center gap-1.5"><FiCheckCircle className="text-slate-300" /> Close:</span>
                <span className="text-slate-700">{formatDateTime(item.closed_at)}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1 mt-auto">
              <button
                onClick={() => openViewModal(item)}
                className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-600 font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
              >
                <FiEye size={14} /> View
              </button>

              {item.report_status === "CLOSED" && (
                <button
                  onClick={() => {
                    setSelectedReport(item);
                    setForm({ title: item.project_name, message: "" });
                    setModal(true);
                  }}
                  className="flex-1 py-3 rounded-2xl bg-indigo-50 text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 shadow-sm shadow-indigo-100"
                >
                  <FiMessageSquare size={14} /> Request
                </button>
              )}
              {item.report_status === "CLOSED" && (
                <button
                  onClick={() => handleDownloadAllFilesAsZIP(item.report_id)}
                  className="w-12 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  title="Download All"
                >
                  <FiDownload size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden lg:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-sm">ID</th>
                <th className="p-4 font-semibold text-sm">Project Details</th>
                <th className="p-4 font-semibold text-sm">User</th>
                <th className="p-4 font-semibold text-sm">Timings</th>
                <th className="p-4 font-semibold text-sm text-center">Status</th>
                <th className="p-4 font-semibold text-sm text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.map((item, index) => (
                <tr key={item.report_id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="p-4 text-slate-500 font-mono text-xs">#{item.report_id}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center">
                        <FiFileText />
                      </div>
                      <div>
                        <div className="font-bold text-slate-800 flex items-center gap-2">
                          {item.project_name}
                          {item.project_status === 'COMPLETED' && (
                            <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-black uppercase tracking-tighter border border-blue-200">Completed</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">ID: {item.project_id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-medium text-slate-700">{item.user_name}</td>
                  <td className="p-4 text-xs text-slate-500 space-y-1">
                    <div className="flex items-center gap-2"><FiClock className="text-emerald-500" /> Start: {formatDateTime(item.started_at)}</div>
                    <div className="flex items-center gap-2"><FiCheckCircle className="text-slate-400" /> Close: {formatDateTime(item.closed_at)}</div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase ${item.report_status === 'WORKING' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                      {item.report_status}
                    </span>
                  </td>
                  <td className="p-4 flex justify-center gap-2">
                    <button
                      onClick={() => openViewModal(item)}
                      className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <FiEye size={18} />
                    </button>
                    {item.report_status === "CLOSED" && (
                      <button
                        onClick={() => {
                          setSelectedReport(item);
                          setForm({ title: item.project_name, message: "" });
                          setModal(true);
                        }}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Request Update"
                      >
                        <FiMessageSquare size={18} />
                      </button>
                    )}
                    {item.report_status === "CLOSED" && (
                      <button
                        onClick={() => handleDownloadAllFilesAsZIP(item.report_id)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Download Session Files"
                      >
                        <FiDownload size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredReports.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400 italic">No reports found using current filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewModal && viewReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-4">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FiFileText className="text-indigo-600" /> Report Details
              </h2>
              <button onClick={closeViewModal} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">Project</label>
                  <p className="text-lg font-bold text-slate-800">{viewReport.project_name}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase">Employee</label>
                  <p className="text-lg font-bold text-slate-800">{viewReport.user_name}</p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <FiClock className="text-emerald-500" />
                    <span className="font-bold text-slate-700 text-sm">Start Description</span>
                    <span className="ml-auto text-xs font-mono text-slate-400">{formatDateTime(viewReport.started_at)}</span>
                  </div>
                  <p className="text-sm text-slate-600 pl-6">{viewReport.start_description || "—"}</p>
                </div>
                <div className="border-t border-slate-200 my-2"></div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <FiCheckCircle className="text-blue-500" />
                    <span className="font-bold text-slate-700 text-sm">Close Description</span>
                    <span className="ml-auto text-xs font-mono text-slate-400">{formatDateTime(viewReport.closed_at)}</span>
                  </div>
                  <p className="text-sm text-slate-600 pl-6">{viewReport.close_description || "—"}</p>
                </div>
              </div>

              <div className="flex justify-between items-center bg-slate-100 p-3 rounded-xl">
                <span className="text-sm font-bold text-slate-500 uppercase">Status</span>
                <span className={`px-3 py-1 rounded-lg text-sm font-bold uppercase ${viewReport.report_status === 'WORKING' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                  }`}>
                  {viewReport.report_status}
                </span>
              </div>

              {(() => {
                const filePaths = viewReport.file_paths
                  ? JSON.parse(viewReport.file_paths || "[]")
                  : (typeof viewReport.attachments === 'string'
                    ? JSON.parse(viewReport.attachments || "[]")
                    : (viewReport.attachments || []));

                if (filePaths.length === 0) return null;

                return (
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <label className="text-xs font-bold text-slate-400 uppercase">Session Attachments</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filePaths.map((path, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleDownloadProjectFile(path)}
                          className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                              <FiDownload />
                            </div>
                            <div className="text-left">
                              <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{path.split('/').pop()}</p>
                              <p className="text-[10px] text-slate-400">Download Session File</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end p-6 bg-slate-50 border-t border-slate-100">
              <button
                onClick={closeViewModal}
                className="px-6 py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REQUEST MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-4">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Request Update</h2>
              <button onClick={() => { setModal(false); setErrors({}); }} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Title*</label>
                <input
                  className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.title ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`}
                  placeholder="Enter request title"
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    if (errors.title) setErrors({ ...errors, title: "" });
                  }}
                />
                {errors.title && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.title}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Message*</label>
                <textarea
                  className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.message ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all resize-none`}
                  rows={4}
                  placeholder="Enter your message..."
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: "" });
                  }}
                />
                {errors.message && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.message}</p>}
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 pt-2">
              <button
                onClick={() => { setModal(false); setErrors({}); }}
                className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

<<<<<<< HEAD
export default Report;
=======
export default Reports;
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
