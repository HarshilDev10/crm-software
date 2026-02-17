import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";
import { FiPlus, FiEye, FiX, FiCalendar, FiClock, FiLink, FiUsers, FiVideo, FiCheckCircle, FiXCircle, FiTrendingUp } from "react-icons/fi";
import useSocket from "../../hooks/useSocket";

const Meetings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);
  const processedHighlight = useRef(null);

  useEffect(() => {
    if (highlightId) {
      // Immediately clear the location state to prevent re-highlight on refresh
      navigate(location.pathname, { replace: true, state: {} });
      setActiveHighlight(highlightId);

      // Stop the highlight after 7 seconds
      const timer = setTimeout(() => {
        setActiveHighlight(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [highlightId, location.pathname, navigate]);

  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);

  const [createModal, setCreateModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  const [form, setForm] = useState({
    title: "",
    agenda: "",
    meeting_date: "",
    meet_link: "",
    participants: []
  });
  const [errors, setErrors] = useState({});

  /* ================= FETCH DATA ================= */

  const fetchMeetings = async () => {
    try {
      const res = await api.get("/meetings");
      setMeetings(res.data);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load meetings");
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data.filter((u) => u.role === "user"));
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchMeetings();
    fetchUsers();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("meeting:created", fetchMeetings);
  useSocket("meeting:updated", fetchMeetings);
  useSocket("meeting:deleted", fetchMeetings);

  useEffect(() => {
    if (activeHighlight) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`meeting-${activeHighlight}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        processedHighlight.current = null;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeHighlight, meetings]);

  /* ================= HANDLERS ================= */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleParticipant = (id) => {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((p) => p !== id)
        : [...prev.participants, id]
    }));
  };

  const validateForm = () => {
    let newErrors = {};
    if (!form.title.trim()) newErrors.title = "Meeting title is required";
    if (!form.meet_link.trim()) newErrors.meet_link = "Meeting link is required";
    else if (!/^(https?:\/\/)/.test(form.meet_link)) newErrors.meet_link = "Invalid link format";
    if (!form.meeting_date) newErrors.meeting_date = "Date and time are required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fill required fields");
      return;
    }

    try {
      await api.post("/meetings", form);
      toast.success("Meeting scheduled successfully");
      setCreateModal(false);
      setForm({
        title: "",
        agenda: "",
        meeting_date: "",
        meet_link: "",
        participants: []
      });
      fetchMeetings();
    } catch (err) {
      console.log(err);
      toast.error("Failed to schedule meeting");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const updateMeetingStatus = async (id, status) => {
    try {
      await api.put(`/meetings/status/${id}`, { status });
      toast.success(`Meeting marked as ${status.toLowerCase()}`);
      setViewModal(false);
      setSelectedMeeting(null);
      fetchMeetings();
    } catch (err) {
      console.log(err);
      toast.error("Failed to update meeting status");
    }
  };

  // ✅ AUTO CLOSE MEETING AFTER 1 DAY
  const isMeetingClosed = (meetingDate) => {
    const now = new Date();
    const scheduled = new Date(meetingDate);

    // Difference in days
    const diffTime = now - scheduled;
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    return diffDays > 1; // ✅ Closed if more than 1 day passed
  };




  /* ================= UI ================= */

  return (
    <div className="w-full h-full animate-fadeIn">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Meetings Panel
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">
            Schedule and manage collaborative sessions efficiently.
          </p>
        </div>

        <button
          onClick={() => setCreateModal(true)}
          className="w-full md:w-auto px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <FiPlus size={20} />
          <span>Schedule Meeting</span>
        </button>
      </div>

      {/* ================= MOBILE VIEW (CARDS) ================= */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {meetings.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-400">
            No meetings scheduled yet.
          </div>
        ) : (
          meetings.map((m, index) => (
            <div
              key={m.id}
              id={`meeting-${m.id}`}
              className={`glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp ${activeHighlight == m.id ? 'blink-effect' : ''}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <FiVideo size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 line-clamp-1">{m.title}</h3>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-600 flex items-center gap-2">
                    <FiCalendar className="text-slate-400" /> {formatDate(m.meeting_date)}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase
                    ${isMeetingClosed(m.meeting_date)
                        ? "bg-gray-200 text-gray-600"
                        : m.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-700"
                          : m.status === "CANCELLED"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-blue-100 text-blue-700"
                      }`}
                  >
                    {isMeetingClosed(m.meeting_date) ? "CLOSED" : (m.status || "SCHEDULED")}
                  </span>
                </div>
                <div className="flex gap-2">
                  {m.meet_link ? (
                    isMeetingClosed(m.meeting_date) ? (
                      <button
                        disabled
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 
                        bg-gray-100 text-gray-400 text-xs font-bold rounded-xl cursor-not-allowed border border-slate-200"
                      >
                        Closed
                      </button>
                    ) : (
                      <a
                        href={m.meet_link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 
                        bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all shadow-md"
                      >
                        <FiVideo size={16} /> Join Meeting
                      </a>
                    )
                  ) : (
                    <span className="text-slate-400 text-xs bg-slate-50 px-4 py-2.5 rounded-xl border border-dotted border-slate-200 flex-1 text-center font-medium">No Link</span>
                  )}
                  <button
                    onClick={() => {
                      setSelectedMeeting(m);
                      setViewModal(true);
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-all border border-slate-100 shadow-sm"
                    title="View Details"
                  >
                    <FiEye size={20} />
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-50">
                <button
                  onClick={() => {
                    setSelectedMeeting(m);
                    setViewModal(true);
                  }}
                  className="w-full py-2 rounded-lg bg-slate-50 text-slate-600 font-medium hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                >
                  <FiEye /> View Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ================= DESKTOP VIEW (TABLE) ================= */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-sm">Meeting ID</th>
                <th className="p-4 font-semibold text-sm">Meeting Title</th>
                <th className="p-4 font-semibold text-sm">Scheduled Date</th>
                <th className="p-4 font-semibold text-sm text-center">Status</th>
                <th className="p-4 font-semibold text-sm text-center">Join Link</th>
                <th className="p-4 font-semibold text-sm text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meetings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-slate-400 italic">No meetings found.</td>
                </tr>
              ) : (
                meetings.map((m, index) => (
                  <tr
                    key={m.id}
                    id={`meeting-${m.id}`}
                    className={`hover:bg-blue-50/40 transition-colors ${activeHighlight == m.id ? 'blink-effect' : ''}`}
                  >
                    <td className="p-4 ">
                      <span className="text-sm text-slate-500">#{m.id}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                          <FiVideo />
                        </div>
                        <span className="font-bold text-slate-800">{m.title}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">
                      <div className="flex flex-col">
                        <span>{new Date(m.meeting_date).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        <span className="text-xs text-slate-400 font-mono">{new Date(m.meeting_date).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase ${m.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" :
                        m.status === "CANCELLED" ? "bg-rose-100 text-rose-700" :
                          "bg-blue-100 text-blue-700"
                        }`}>
                        {m.status || "SCHEDULED"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {m.status === "CANCELLED" ? (
                        <span className="text-red-600 p-2 font-bold text-xs">
                          Meeting Cancelled
                        </span>
                      ) : m.status === "COMPLETED" ? (
                        <span className="text-green-600 p-2 font-bold text-xs">
                          Meeting Completed
                        </span>
                      )
                        : (
                          <a
                            href={m.meet_link}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-blue-600 text-white p-2 rounded-lg shadow-lg hover:bg-blue-500"
                          >
                            Join
                          </a>
                        )}

                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        <button
                          onClick={() => {
                            setSelectedMeeting(m);
                            setViewModal(true);
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="View Details"
                        >
                          <FiEye size={20} />
                        </button>
                        {m.status !== "COMPLETED" && m.status !== "CANCELLED" && !isMeetingClosed(m.meeting_date) && (
                          <>
                            <button
                              onClick={() => updateMeetingStatus(m.id, "COMPLETED")}
                              className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                              title="Mark Completed"
                            >
                              <FiCheckCircle size={20} />
                            </button>
                            <button
                              onClick={() => updateMeetingStatus(m.id, "CANCELLED")}
                              className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                              title="Cancel Meeting"
                            >
                              <FiXCircle size={20} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= CREATE MODAL ================= */}
      {createModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">New Meeting Request</h2>
              <button onClick={() => { setCreateModal(false); setErrors({}); }} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <form className="p-4 sm:p-6 space-y-4 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar" onSubmit={handleCreateMeeting}>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Meeting Title*</label>
                <input
                  name="title"
                  placeholder="E.g. Project Kickoff"
                  value={form.title}
                  onChange={(e) => {
                    handleChange(e);
                    if (errors.title) setErrors({ ...errors, title: "" });
                  }}
                  className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.title ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`}
                />
                {errors.title && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.title}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Agenda</label>
                <textarea
                  name="agenda"
                  placeholder="What will be discussed?"
                  value={form.agenda}
                  onChange={handleChange}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all resize-none"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Date & Time*</label>
                  <input
                    type="datetime-local"
                    name="meeting_date"
                    value={form.meeting_date}
                    onChange={(e) => {
                      handleChange(e);
                      if (errors.meeting_date) setErrors({ ...errors, meeting_date: "" });
                    }}
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.meeting_date ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`}
                  />
                  {errors.meeting_date && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.meeting_date}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Meeting Link*</label>
                  <input
                    type="text"
                    name="meet_link"
                    placeholder="https://meet.google.com/..."
                    value={form.meet_link}
                    onChange={(e) => {
                      handleChange(e);
                      if (errors.meet_link) setErrors({ ...errors, meet_link: "" });
                    }}
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${errors.meet_link ? 'border-rose-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`}
                  />
                  {errors.meet_link && <p className="text-rose-500 text-[10px] font-bold mt-1 ml-1 uppercase">{errors.meet_link}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">Select Participants</label>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 max-h-40 overflow-y-auto space-y-2 grid grid-cols-1 sm:grid-cols-2">
                  {users.map((u) => (
                    <label key={u.id} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={form.participants.includes(u.id)}
                        onChange={() => toggleParticipant(u.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-400 border-slate-300"
                      />
                      <span className="text-sm text-slate-600 group-hover:text-blue-600 transition-colors">{u.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setCreateModal(false); setErrors({}); }}
                  className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-400/30 hover:scale-105 active:scale-95 transition-all"
                >
                  Create Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW MODAL ================= */}
      {viewModal && selectedMeeting && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FiVideo className="text-blue-600" /> Meeting
              </h2>
              <button onClick={() => { setViewModal(false); setSelectedMeeting(null); }} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subject</label>
                  <h3 className="text-2xl font-bold text-slate-800 tracking-tight leading-7">{selectedMeeting.title}</h3>
                </div>
                <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${selectedMeeting.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                  selectedMeeting.status === 'CANCELLED' ? 'bg-rose-100 text-rose-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                  {selectedMeeting.status || "SCHEDULED"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase mb-1">
                    <FiCalendar /> Schedule
                  </div>
                  <p className="text-sm font-bold text-slate-700">{new Date(selectedMeeting.meeting_date).toLocaleDateString("en-IN", { weekday: 'short', day: '2-digit', month: 'short' })}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase mb-1">
                    <FiClock /> Time
                  </div>
                  <p className="text-sm font-bold text-slate-700">{new Date(selectedMeeting.meeting_date).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Discussion Agenda</label>
                <div className="p-4 bg-white rounded-xl border border-slate-200 text-slate-600 text-sm leading-relaxed min-h-[80px]">
                  {selectedMeeting.agenda || "No agenda provided for this meeting."}
                </div>
              </div>

              {selectedMeeting.meet_link && (
                isMeetingClosed(selectedMeeting.meeting_date) ? (
                  <button
                    disabled
                    className="w-full flex items-center justify-center gap-2 
      px-6 py-3 bg-gray-300 text-gray-500 font-bold 
      rounded-xl cursor-not-allowed"
                  >
                    Meeting Closed
                  </button>
                ) : (
                  <a
                    href={selectedMeeting.meet_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 
      px-6 py-3 bg-blue-600 text-white font-bold 
      rounded-xl shadow-lg hover:bg-blue-700 hover:scale-[1.02] hover:transition-all"
                  >
                    <FiVideo size={20} /> Join Meet Now
                  </a>
                )
              )}

              {selectedMeeting.status !== "COMPLETED" && selectedMeeting.status !== "CANCELLED" && !isMeetingClosed(selectedMeeting.meeting_date) && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <button
                    onClick={() => updateMeetingStatus(selectedMeeting.id, "COMPLETED")}
                    className="flex items-center justify-center gap-2 py-3 bg-emerald-50 text-emerald-700 font-bold text-xs uppercase tracking-wide rounded-xl border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all"
                  >
                    <FiCheckCircle size={18} /> Mark Completed
                  </button>
                  <button
                    onClick={() => updateMeetingStatus(selectedMeeting.id, "CANCELLED")}
                    className="flex items-center justify-center gap-2 py-3 bg-rose-50 text-rose-700 font-bold text-xs uppercase tracking-wide rounded-xl border border-rose-100 hover:bg-rose-600 hover:text-white transition-all"
                  >
                    <FiXCircle size={18} /> Cancel Meeting
                  </button>
                </div>
              )}

            </div>

            <div className="flex justify-end p-6 bg-slate-50 border-t border-slate-100">
              <button
                onClick={() => { setViewModal(false); setSelectedMeeting(null); }}
                className="px-6 py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Meetings;
