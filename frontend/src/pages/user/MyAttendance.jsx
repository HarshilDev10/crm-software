import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiClock, FiCalendar, FiLogOut, FiPlus, FiAlertCircle } from 'react-icons/fi';
import api from '../../utils/RoutingApi';
import useSocket from '../../hooks/useSocket';
import toast from 'react-hot-toast';

const MyAttendance = () => {
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('attendance');
  const [leaveModal, setLeaveModal] = useState(false);

  // Leave Form State
  const [leaveForm, setLeaveForm] = useState({
    leave_type: 'CASUAL',
    start_date: '',
    end_date: '',
    reason: ''
  });

  // Date Filter State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statusRes, logsRes, leavesRes] = await Promise.all([
        api.get('/attendance/status'),
        api.get('/attendance/my-logs'),
        api.get('/leave-requests/my')
      ]);
      setStatus(statusRes.data);
      setLogs(logsRes.data);
      setLeaveRequests(leavesRes.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch attendance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("attendance:updated", fetchData);
  useSocket("leave:updated", fetchData);

  const handleCheckIn = async () => {
    if (!navigator.geolocation) {
      return toast.error("Geolocation is not supported by your browser");
    }

    toast.loading("Verifying location...", { id: 'geo' });

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        await api.post('/attendance/check-in', { latitude, longitude });
        toast.success("Checked in successfully!", { id: 'geo' });
        fetchData();
      } catch (err) {
        toast.error(err.response?.data?.error || "Failed to check in", { id: 'geo' });
      }
    }, (error) => {
      let msg = "Location access denied. Please allow location to check in.";
      if (error.code === error.TIMEOUT) msg = "Location request timed out. Please try again.";
      toast.error(msg, { id: 'geo' });
    }, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    });
  };

  const handleCheckOut = async () => {
    try {
      await api.post('/attendance/check-out');
      toast.success("Checked out successfully!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to check out");
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leave-requests', leaveForm);
      toast.success("Leave request submitted!");
      setLeaveModal(false);
      setLeaveForm({ leave_type: 'CASUAL', start_date: '', end_date: '', reason: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to submit leave request");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '--:--';
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) return <div className="p-10 text-center font-bold text-slate-400">Loading Attendance...</div>;

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            My Attendance
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Mark your presence and manage leaves.</p>
        </div>
        <div className="flex gap-4">
          {!status?.check_in ? (
            <button onClick={handleCheckIn} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:scale-105 transition-transform">
              <FiCheckCircle /> Check In
            </button>
          ) : !status?.check_out ? (
            <button onClick={handleCheckOut} className="flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-100 hover:scale-105 transition-transform">
              <FiLogOut /> Check Out
            </button>
          ) : (
            <div className="px-6 py-3 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl font-bold flex items-center gap-2">
              <FiCheckCircle /> Work Completed for Today
            </div>
          )}
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit mb-8">
        <button onClick={() => setActiveTab('attendance')} className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'attendance' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Attendance Logs</button>
        <button onClick={() => setActiveTab('leaves')} className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'leaves' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Leave Requests</button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-wrap items-end gap-4 mb-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="p-3 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:ring-2 focus:ring-blue-100 font-bold text-slate-600 text-sm"
          />
        </div>
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="p-3 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:ring-2 focus:ring-blue-100 font-bold text-slate-600 text-sm"
          />
        </div>
        <button
          onClick={() => { setStartDate(''); setEndDate(''); }}
          className="px-6 py-3 bg-slate-100 text-slate-500 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
        >
          Clear Filters
        </button>
      </div>

      {activeTab === 'attendance' ? (
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase">Date</th>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Check In</th>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Check Out</th>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Total Hours</th>
                <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {logs
                .filter(log => {
                  if (!startDate && !endDate) return true;
                  const logDate = new Date(log.date).setHours(0, 0, 0, 0);
                  const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
                  const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;
                  if (start && logDate < start) return false;
                  if (end && logDate > end) return false;
                  return true;
                })
                .length === 0 ? (
                <tr><td colSpan="5" className="p-10 text-center text-slate-400 italic">No attendance records found for the selected range.</td></tr>
              ) : (
                logs
                  .filter(log => {
                    if (!startDate && !endDate) return true;
                    const logDate = new Date(log.date).setHours(0, 0, 0, 0);
                    const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
                    const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;
                    if (start && logDate < start) return false;
                    if (end && logDate > end) return false;
                    return true;
                  })
                  .map((log) => (
                    <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-bold text-slate-700">{formatDate(log.date)}</td>
                      <td className="p-4 text-center text-slate-600 font-medium">{formatTime(log.check_in)}</td>
                      <td className="p-4 text-center text-slate-600 font-medium">{formatTime(log.check_out)}</td>
                      <td className="p-4 text-center">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold">{log.total_hours || '0.00'} hrs</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${log.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button onClick={() => setLeaveModal(true)} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">
              <FiPlus /> Apply for Leave
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leaveRequests
              .filter(req => {
                if (!startDate && !endDate) return true;
                const reqStart = new Date(req.start_date).setHours(0, 0, 0, 0);
                const reqEnd = new Date(req.end_date).setHours(23, 59, 59, 999);
                const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
                const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;

                // Show if the leave period overlaps with the filter range
                if (start && reqEnd < start) return false;
                if (end && reqStart > end) return false;
                return true;
              })
              .length === 0 ? (
              <div className="col-span-full p-10 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">No leave requests found for the selected range.</div>
            ) : (
              leaveRequests
                .filter(req => {
                  if (!startDate && !endDate) return true;
                  const reqStart = new Date(req.start_date).setHours(0, 0, 0, 0);
                  const reqEnd = new Date(req.end_date).setHours(23, 59, 59, 999);
                  const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
                  const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;
                  if (start && reqEnd < start) return false;
                  if (end && reqStart > end) return false;
                  return true;
                })
                .map((req) => (
                  <div key={req.id} className="glass-card p-6 rounded-2xl border border-slate-100 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold uppercase">{req.leave_type}</span>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                        req.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>{req.status}</span>
                    </div>
                    <h3 className="font-bold text-slate-800 mb-1">{formatDate(req.start_date)} - {formatDate(req.end_date)}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2">{req.reason}</p>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* LEAVE MODAL */}
      {leaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Apply for Leave</h2>
            <form onSubmit={handleLeaveSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Leave Type</label>
                <select
                  value={leaveForm.leave_type}
                  onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100 font-bold text-slate-600"
                >
                  <option value="CASUAL">Casual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="EARNED">Earned Leave</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Start Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.start_date}
                    onChange={(e) => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">End Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.end_date}
                    onChange={(e) => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Reason</label>
                <textarea
                  required
                  rows={4}
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100 resize-none"
                  placeholder="Why are you taking leave?"
                ></textarea>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setLeaveModal(false)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAttendance;
