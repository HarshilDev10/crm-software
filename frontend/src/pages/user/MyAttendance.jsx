<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCalendar, FiCheckCircle, FiLogOut, FiPlus } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate, formatTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
=======
import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiClock, FiCalendar, FiLogOut, FiPlus, FiAlertCircle } from 'react-icons/fi';
import api from '../../utils/RoutingApi';
import useSocket from '../../hooks/useSocket';
import toast from 'react-hot-toast';
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const MyAttendance = () => {
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
<<<<<<< HEAD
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
=======
  const [activeTab, setActiveTab] = useState('attendance');
  const [leaveModal, setLeaveModal] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);

  // Leave Form State
  const [leaveForm, setLeaveForm] = useState({
    leave_type: 'CASUAL',
    start_date: '',
    end_date: '',
    reason: ''
  });

  // Date Filter State
  const [selectedDate, setSelectedDate] = useState('');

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
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      toast.error("Failed to fetch attendance data");
    } finally {
      setLoading(false);
    }
<<<<<<< HEAD
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useSocket("attendance:updated", fetchData);
  useSocket("leave:updated", fetchData);

  const handleCheckIn = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    toast.loading("Verifying office location...", { id: "geo" });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          setCheckingIn(true);
          const res = await api.post("/attendance/check-in", { latitude, longitude });
          toast.success(res.data?.message || "Checked in successfully!", { id: "geo" });
          fetchData();
        } catch (err) {
          toast.error(err.response?.data?.error || "Failed to check in", { id: "geo" });
        } finally {
          setCheckingIn(false);
        }
      },
      (error) => {
        const msg =
          error.code === error.TIMEOUT
            ? "Location request timed out. Please try again."
            : "Location access denied. Please allow location to check in.";
        toast.error(msg, { id: "geo" });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
=======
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
        setCheckingIn(true);
        await api.post('/attendance/check-in', { latitude, longitude });
        toast.success("Checked in successfully!", { id: 'geo' });
        fetchData();
      } catch (err) {
        toast.error(err.response?.data?.error || "Failed to check in", { id: 'geo' });
      } finally {
        setCheckingIn(false);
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
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  };

  const handleCheckOut = async () => {
    try {
<<<<<<< HEAD
      const res = await api.post("/attendance/check-out");
      toast.success(res.data?.message || "Checked out successfully!");
=======
      await api.post('/attendance/check-out');
      toast.success("Checked out successfully!");
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to check out");
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
<<<<<<< HEAD
      await api.post("/leave-requests", leaveForm);
      toast.success("Leave request submitted!");
      setLeaveModal(false);
      setLeaveForm({ leave_type: "CASUAL", start_date: "", end_date: "", reason: "" });
=======
      await api.post('/leave-requests', leaveForm);
      toast.success("Leave request submitted!");
      setLeaveModal(false);
      setLeaveForm({ leave_type: 'CASUAL', start_date: '', end_date: '', reason: '' });
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to submit leave request");
    }
  };

<<<<<<< HEAD
  const filteredLogs = logs.filter((log) => {
    if (!selectedDate) return true;
    return new Date(log.date).toISOString().split("T")[0] === selectedDate;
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
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <FiCalendar className="text-slate-400" size={16} />
=======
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
            <button
              onClick={handleCheckIn}
              disabled={checkingIn}
              className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl font-bold shadow-lg transition-all ${checkingIn ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 shadow-blue-100 hover:scale-105'}`}
            >
              <FiCheckCircle /> {checkingIn ? "Checking..." : "Check In"}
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
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Filter by Date</label>
          <div className="flex items-center gap-3 bg-slate-50 p-1.1 rounded-xl border border-slate-100 px-3">
            <FiCalendar className="text-slate-400" />
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
<<<<<<< HEAD
              className="bg-transparent text-sm text-slate-700 outline-none"
            />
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
=======
              className="p-2.5 bg-transparent outline-none font-bold text-slate-600 text-sm cursor-pointer"
            />
          </div>
        </div>
        <button
          onClick={() => { setSelectedDate(''); }}
          className="px-6 py-3 bg-slate-100 text-slate-500 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
        >
          Reset
        </button>
      </div>

      {activeTab === 'attendance' ? (
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-100 shadow-sm transition-all animate-fadeInUp">
          {/* DESKTOP TABLE */}
          <div className="hidden md:block">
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
                    if (!selectedDate) return true;
                    const logDate = new Date(log.date).toISOString().split('T')[0];
                    return logDate === selectedDate;
                  })
                  .length === 0 ? (
                  <tr><td colSpan="5" className="p-10 text-center text-slate-400 italic">No attendance records found for the selected range.</td></tr>
                ) : (
                  logs
                    .filter(log => {
                      if (!selectedDate) return true;
                      const logDate = new Date(log.date).toISOString().split('T')[0];
                      return logDate === selectedDate;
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

          {/* MOBILE CARDS */}
          <div className="md:hidden grid grid-cols-1 gap-4 p-4 bg-slate-50/50">
            {logs
              .filter(log => {
                if (!selectedDate) return true;
                const logDate = new Date(log.date).toISOString().split('T')[0];
                return logDate === selectedDate;
              })
              .length === 0 ? (
              <div className="p-10 text-center text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">
                No attendance records found.
              </div>
            ) : (
              logs
                .filter(log => {
                  if (!selectedDate) return true;
                  const logDate = new Date(log.date).toISOString().split('T')[0];
                  return logDate === selectedDate;
                })
                .map((log) => (
                  <div key={log.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4 animate-fadeInUp">
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-700">{formatDate(log.date)}</span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Logged Log</span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${log.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                        {log.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Check In</p>
                        <p className="text-sm font-bold text-slate-600">{formatTime(log.check_in)}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Check Out</p>
                        <p className="text-sm font-bold text-slate-600">{formatTime(log.check_out)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <FiClock className="text-blue-500" />
                        <span className="text-xs font-bold text-slate-500">Duration</span>
                      </div>
                      <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-black">
                        {log.total_hours || '0.00'} hrs
                      </span>
                    </div>
                  </div>
                ))
            )}
          </div>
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
                if (!selectedDate) return true;
                const reqStart = new Date(req.start_date).toISOString().split('T')[0];
                const reqEnd = new Date(req.end_date).toISOString().split('T')[0];
                return selectedDate >= reqStart && selectedDate <= reqEnd;
              })
              .length === 0 ? (
              <div className="col-span-full p-10 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">No leave requests found for the selected range.</div>
            ) : (
              leaveRequests
                .filter(req => {
                  if (!selectedDate) return true;
                  const reqStart = new Date(req.start_date).toISOString().split('T')[0];
                  const reqEnd = new Date(req.end_date).toISOString().split('T')[0];
                  return selectedDate >= reqStart && selectedDate <= reqEnd;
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
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

export default MyAttendance;
