import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCalendar, FiCheckCircle, FiLogOut, FiPlus } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate, formatTime, toInputDate } from "../../utils/formatters";
import { getCurrentCoordinates } from "../../utils/location";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const MyAttendance = () => {
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("attendance");
  const [selectedDate, setSelectedDate] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);

  const [leaveModal, setLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leave_type: "CASUAL",
    start_date: "",
    end_date: "",
    reason: "",
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [statusRes, logsRes, leavesRes] = await Promise.all([
        api.get("/attendance/status"),
        api.get("/attendance/my-logs"),
        api.get("/leave-requests/my"),
      ]);
      setStatus(statusRes.data);
      setLogs(logsRes.data || []);
      setLeaveRequests(leavesRes.data || []);
    } catch {
      toast.error("Failed to fetch attendance data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useSocket("attendance:updated", fetchData);
  useSocket("leave:updated", fetchData);

  useEffect(() => {
    const handleLocalAttendanceUpdate = () => fetchData();
    window.addEventListener("crm:attendance-updated", handleLocalAttendanceUpdate);
    return () => {
      window.removeEventListener("crm:attendance-updated", handleLocalAttendanceUpdate);
    };
  }, [fetchData]);

  const handleCheckIn = async () => {
    toast.loading("Verifying office location...", { id: "geo" });

    try {
      setCheckingIn(true);
      const { latitude, longitude } = await getCurrentCoordinates();
      const res = await api.post("/attendance/check-in", { latitude, longitude });
      toast.success(res.data?.message || "Checked in successfully!", { id: "geo" });
      window.dispatchEvent(new CustomEvent("crm:attendance-updated"));
      fetchData();
    } catch (err) {
      let msg = err.response?.data?.error || "Failed to check in";
      if (!err.response) {
        msg =
          err.code === 3
            ? "Location request timed out. Please try again."
            : err.code === 1
            ? "Location access denied. Please allow browser location to check in."
            : err.message || msg;
      }
      toast.error(msg, { id: "geo" });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      const res = await api.post("/attendance/check-out");
      toast.success(res.data?.message || "Checked out successfully!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to check out");
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/leave-requests", leaveForm);
      toast.success("Leave request submitted!");
      setLeaveModal(false);
      setLeaveForm({ leave_type: "CASUAL", start_date: "", end_date: "", reason: "" });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to submit leave request");
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (!selectedDate) return true;
    return toInputDate(log.date) === selectedDate;
  });

  if (loading) {
    return <LoadingSpinner label="Loading attendance..." />;
  }

  return (
    <div>
      <PageHeader
        title="My Attendance"
        subtitle="Check in/out at the office, track hours, and apply for leave."
        actions={
          <div className="flex flex-wrap gap-2">
            {!status?.check_in ? (
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={checkingIn}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <FiCheckCircle size={16} /> {checkingIn ? "Checking In..." : "Check In"}
              </button>
            ) : !status?.check_out ? (
              <button
                type="button"
                onClick={handleCheckOut}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <FiLogOut size={16} /> Check Out
              </button>
            ) : (
              <span className="px-4 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                <FiCheckCircle size={15} /> Completed Today ({status.total_hours || "0.00"} hrs)
              </span>
            )}

            <button
              type="button"
              onClick={() => setLeaveModal(true)}
              className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <FiPlus size={16} /> Apply Leave
            </button>
          </div>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("attendance")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "attendance"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            Attendance History
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("leaves")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "leaves"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            My Leaves ({leaveRequests.length})
          </button>
        </div>

        {activeTab === "attendance" && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <FiCalendar className="text-slate-400" size={16} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-sm text-slate-700 outline-none"
              />
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate("")}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {activeTab === "attendance" ? (
        filteredLogs.length === 0 ? (
          <EmptyState title="No attendance logs found" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:hidden gap-4">
              {filteredLogs.map((log) => (
                <div key={log.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800 text-sm">{formatDate(log.date)}</span>
                    <Badge>{log.status || "PRESENT"}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-center bg-slate-50 p-2.5 rounded-xl">
                    <div>
                      <span className="text-slate-400 block">In</span>
                      <span className="font-semibold">{formatTime(log.check_in)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Out</span>
                      <span className="font-semibold">{formatTime(log.check_out)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Hours</span>
                      <span className="font-semibold text-blue-600">{log.total_hours || "0.00"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-4">Date</th>
                      <th className="p-4 text-center">Check In</th>
                      <th className="p-4 text-center">Check Out</th>
                      <th className="p-4 text-center">Working Hours</th>
                      <th className="p-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70">
                        <td className="p-4 font-semibold text-slate-800">{formatDate(log.date)}</td>
                        <td className="p-4 text-center text-slate-600">{formatTime(log.check_in)}</td>
                        <td className="p-4 text-center text-slate-600">{formatTime(log.check_out)}</td>
                        <td className="p-4 text-center font-semibold text-blue-600">
                          {log.total_hours || "0.00"} hrs
                        </td>
                        <td className="p-4 text-center">
                          <Badge>{log.status || "PRESENT"}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )
      ) : leaveRequests.length === 0 ? (
        <EmptyState title="No leave requests submitted" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaveRequests.map((req) => (
            <div key={req.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-indigo-600 uppercase">{req.leave_type}</span>
                <Badge>{req.status}</Badge>
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {formatDate(req.start_date)} – {formatDate(req.end_date)}
              </p>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                {req.reason}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={leaveModal} onClose={() => setLeaveModal(false)} title="Apply for Leave">
        <form onSubmit={handleLeaveSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Leave Type
            </label>
            <select
              value={leaveForm.leave_type}
              onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            >
              <option value="CASUAL">Casual Leave</option>
              <option value="SICK">Sick Leave</option>
              <option value="EARNED">Earned Leave</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={leaveForm.start_date}
                onChange={(e) => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                End Date *
              </label>
              <input
                type="date"
                required
                value={leaveForm.end_date}
                onChange={(e) => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Reason *
            </label>
            <textarea
              rows={3}
              required
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setLeaveModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyAttendance;
