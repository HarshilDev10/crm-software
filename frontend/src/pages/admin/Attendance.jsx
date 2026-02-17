import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiClock, FiCalendar, FiXCircle, FiUser, FiInfo } from 'react-icons/fi';
import useSocket from '../../hooks/useSocket';
import api from '../../utils/RoutingApi';
import toast from 'react-hot-toast';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('attendance');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [attRes, leavesRes] = await Promise.all([
        api.get(`/admin/attendance?date=${selectedDate}`),
        api.get(`/admin/leave-requests?date=${selectedDate}`)
      ]);
      setAttendance(attRes.data);
      setLeaveRequests(leavesRes.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  // ✅ Real-time Socket Updates
  useSocket("attendance:updated", fetchData);
  useSocket("leave:created", fetchData);
  useSocket("leave:updated", fetchData);

  const handleLeaveStatus = async (id, status) => {
    try {
      await api.put(`/admin/leave-requests/${id}`, { status });
      toast.success(`Leave request ${status.toLowerCase()}!`);
      fetchData();
    } catch (err) {
      toast.error("Failed to update status");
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

  if (loading && attendance.length === 0) return <div className="p-10 text-center font-bold text-slate-400">Loading Attendance Data...</div>;

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Attendance Management
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">Monitor employee presence and process leaves.</p>
        </div>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          <button onClick={() => setActiveTab('attendance')} className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'attendance' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Daily Presence</button>
          <button onClick={() => setActiveTab('leaves')} className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'leaves' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Leave Requests</button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200">
            <FiCalendar className="text-slate-400 ml-2" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="outline-none font-bold text-slate-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {activeTab === 'attendance' ? (
        <div className="glass-card rounded-3xl overflow-hidden border border-slate-100 shadow-sm transition-all animate-fadeInUp">
          {/* DESKTOP TABLE */}
          <div className="hidden md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase">Employee</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Check In</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Check Out</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Total Hours</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length === 0 ? (
                  <tr><td colSpan="5" className="p-10 text-center text-slate-400 italic">No attendance records for this date.</td></tr>
                ) : (
                  attendance.map((user) => (
                    <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100 uppercase">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-700">{user.name}</div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{user.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center text-slate-600 font-medium">{formatTime(user.check_in)}</td>
                      <td className="p-4 text-center text-slate-600 font-medium">{formatTime(user.check_out)}</td>
                      <td className="p-4 text-center">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold">{user.total_hours || '0.00'} hrs</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${user.check_in ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                          {user.check_in ? (user.status || 'PRESENT') : 'ABSENT'}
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
            {attendance.length === 0 ? (
              <div className="p-10 text-center text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">
                No attendance records found.
              </div>
            ) : (
              attendance.map((user) => (
                <div key={user.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-4 animate-fadeInUp">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100 uppercase text-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-700">{user.name}</div>
                        <div className="text-[9px] text-slate-400 uppercase tracking-widest font-black">{user.role}</div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${user.check_in ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                      }`}>
                      {user.check_in ? (user.status || 'PRESENT') : 'ABSENT'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Check In</p>
                      <p className="text-sm font-bold text-slate-600">{formatTime(user.check_in)}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Check Out</p>
                      <p className="text-sm font-bold text-slate-600">{formatTime(user.check_out)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <FiClock className="text-blue-500" />
                      <span className="text-xs font-bold text-slate-500">Total Hours</span>
                    </div>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-xl text-xs font-black shadow-sm">
                      {user.total_hours || '0.00'} hrs
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leaveRequests.length === 0 ? (
            <div className="col-span-full p-20 text-center text-slate-400 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <FiInfo className="mx-auto mb-4 text-slate-300" size={48} />
              <p className="font-bold italic">No leave requests found for this date.</p>
            </div>
          ) : (
            leaveRequests.map((req) => (
              <div key={req.id} className="glass-card p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col h-full border-t-4 border-t-indigo-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                      <FiUser size={14} />
                    </div>
                    <span className="font-bold text-slate-800">{req.user_name}</span>
                  </div>
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                    req.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>{req.status}</span>
                </div>

                <div className="mb-4">
                  <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">Duration</div>
                  <h3 className="font-bold text-slate-700 flex items-center gap-2 text-sm sm:text-base">
                    <FiCalendar size={14} className="text-indigo-400" />
                    {formatDate(req.start_date)} - {formatDate(req.end_date)}
                  </h3>
                </div>

                <div className="mb-6 flex-grow">
                  <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">Reason</div>
                  <p className="text-sm text-slate-500 italic bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed line-clamp-3 leading-relaxed">"{req.reason}"</p>
                </div>

                {req.status === 'PENDING' && (
                  <div className="flex gap-3 pt-4 border-t border-slate-50">
                    <button onClick={() => handleLeaveStatus(req.id, 'REJECTED')} className="flex-1 py-2.5 rounded-xl border border-rose-100 text-rose-500 font-bold text-xs hover:bg-rose-50 transition-colors flex items-center justify-center gap-2">
                      <FiXCircle /> Reject
                    </button>
                    <button onClick={() => handleLeaveStatus(req.id, 'APPROVED')} className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2">
                      <FiCheckCircle /> Approve
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Attendance;
