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

    return matchesSearch && matchesStatus && matchesDate;
  });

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
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Status</option>
            <option value="WORKING">Working</option>
            <option value="CLOSED">Closed</option>
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          />
        </div>
      </div>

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
    </div>
  );
};

export default Report;
