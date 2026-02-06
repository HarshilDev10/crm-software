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

    return matchesSearch && matchesStatus && matchesDate;
  });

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

  const handleDownloadFile = (fileData) => {
    let url = "";

    if (typeof fileData === 'string') {
      if (fileData.startsWith('http')) {
        // Already a full URL (Cloudinary or other)
        url = fileData;
      } else {
        // Legacy local file path
        const filename = fileData.split("/").pop();
        url = `${api.defaults.baseURL}/admin/projects/download/${filename}`;
      }
    } else if (fileData && fileData.url) {
      // Cloudinary object with url property
      url = fileData.url;
    }

    if (url) {
      window.open(url, "_blank");
    }
  };

  const handleDownloadSessionFile = (fileData) => {
    let url = "";

    if (typeof fileData === 'string') {
      if (fileData.startsWith('http')) {
        // Already a full URL (Cloudinary or other)
        url = fileData;
      } else {
        // Legacy local file path
        const filename = fileData.split("/").pop();
        url = `${api.defaults.baseURL}/admin/reports/download/${filename}`;
      }
    } else if (fileData && fileData.url) {
      // Cloudinary object with url property
      url = fileData.url;
    }

    if (url) {
      window.open(url, "_blank");
    }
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
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium"
          >
            <option value="all">All Status</option>
            <option value="WORKING">Working</option>
            <option value="CLOSED">Closed</option>
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium cursor-pointer"
          />
        </div>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
        {filteredReports.map((item, index) => (
          <div
            key={item.report_id}
            className="glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <FiFileText size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 line-clamp-1">{item.project_name}</h3>
                  <div className="flex gap-1.5 mt-0.5">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">#{item.project_id}</p>
                    {item.project_status === 'COMPLETED' && (
                      <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-tighter">Completed</span>
                    )}
                  </div>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${item.report_status === "WORKING"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
                  }`}
              >
                {item.report_status}
              </span>
            </div>

            <p className="text-sm text-slate-600 mb-4 bg-slate-50 p-2 rounded-lg font-medium">User: <span className="text-slate-800">{item.user_name}</span></p>

            <div className="space-y-2 text-xs text-slate-500 mb-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1"><FiClock /> Started:</span>
                <span className="font-mono">{formatDateTime(item.started_at)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1"><FiCheckCircle /> Closed:</span>
                <span className="font-mono">{formatDateTime(item.closed_at)}</span>
              </div>
            </div>


            <div className="flex gap-2 pt-3 border-t border-slate-50">
              <button
                onClick={() => openViewModal(item)}
                className="flex-1 py-2 rounded-lg bg-slate-100 text-slate-600 font-medium hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <FiEye /> View
              </button>

              {item.report_status === "CLOSED" && (
                <button
                  onClick={() => {
                    setSelectedReport(item);
                    setForm({ title: item.project_name, message: "" });
                    setModal(true);
                  }}
                  className="flex-1 py-2 rounded-lg bg-indigo-50 text-indigo-600 font-medium hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                >
                  <FiMessageSquare /> Request
                </button>
              )}
              <button
                onClick={() => openViewModal(item)}
                className="flex-1 py-2 rounded-lg bg-blue-50 text-blue-600 font-medium hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                <FiDownload /> View Files
              </button>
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
                        onClick={() => openViewModal(item)}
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
                      {filePaths.map((fileData, idx) => {
                        // Extract filename from either Cloudinary object or legacy path
                        let fileName = 'Attachment';
                        if (typeof fileData === 'string') {
                          fileName = fileData.split('/').pop();
                        } else if (fileData && fileData.url) {
                          // Extract filename from Cloudinary URL
                          const urlParts = fileData.url.split('/');
                          fileName = urlParts[urlParts.length - 1].split('?')[0]; // Remove query params
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleDownloadSessionFile(fileData)}
                            className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                <FiDownload />
                              </div>
                              <div className="text-left">
                                <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{fileName}</p>
                                <p className="text-[10px] text-slate-400">Download Session File</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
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
    </div>
  );
};

export default Reports;
