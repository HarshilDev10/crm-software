import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";
import useSocket from "../../hooks/useSocket";
import { FiEye, FiX, FiCalendar, FiClock, FiVideo, FiCheckCircle, FiExternalLink } from "react-icons/fi";

const MyMeetings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(highlightId);
  const processedHighlight = useRef(null);

  useEffect(() => {
    if (highlightId && processedHighlight.current !== highlightId) {
      processedHighlight.current = highlightId;
      setActiveHighlight(highlightId);

      const timer = setTimeout(() => {
        setActiveHighlight(null);
        // Clear highlightId from location state
        navigate(location.pathname, { replace: true, state: {} });
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [highlightId, location.pathname, navigate]);

  const [meetings, setMeetings] = useState([]);
  const [viewModal, setViewModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  const fetchMyMeetings = async () => {
    try {
      const res = await api.get("/user/meetings");
      setMeetings(res.data);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load meetings");
    }
  };

  useEffect(() => {
    fetchMyMeetings();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("meeting:created", fetchMyMeetings);
  useSocket("meeting:updated", fetchMyMeetings);
  useSocket("meeting:deleted", fetchMyMeetings);

  useEffect(() => {
    if (activeHighlight) {
      const timer = setTimeout(() => {
        const elements = document.querySelectorAll('.blink-effect');
        const visibleElement = Array.from(elements).find(el => el.offsetParent !== null);
        if (visibleElement) {
          visibleElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        // Reset processed ref to allow highlighting the same item again if navigated back
        processedHighlight.current = null;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeHighlight, meetings]);

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Meetings Schedule
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Coordinate and join your scheduled sessions.</p>
        </div>
        <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold uppercase tracking-widest border border-blue-100">
          {meetings.length} Sessions Scheduled
        </div>
      </div>

      {/* MOBILE CARDS */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {meetings.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-400">No scheduled sessions.</div>
        ) : (
          meetings.map((m, index) => (
            <div key={m.id} className={`glass-card p-5 rounded-xl border border-slate-100 shadow-lg animate-fadeInUp ${activeHighlight == m.id ? 'blink-effect' : ''}`} style={{ animationDelay: `${index * 0.05}s` }}>
              <div className="flex justify-between items-start mb-4">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                  <FiCalendar size={20} />
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${m.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                  m.status === 'CANCELLED' ? 'bg-rose-100 text-rose-700' : m.status === 'CLOSED' ? 'bg-gray-100 text-gray-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                  {m.status || "SCHEDULED"}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">{m.title}</h3>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                  <FiClock size={14} className="text-blue-400" /> {formatDate(m.meeting_date)}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                  <FiCheckCircle size={14} className="text-slate-300" /> {m.duration || 30} Minute Session
                </div>
              </div>
              <div className="flex gap-2">
                {m.meet_link && m.status !== "CANCELLED" && m.status !== "COMPLETED" && m.status !== "CLOSED" && (
                  <a href={m.meet_link} target="_blank" rel="noopener noreferrer" className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all" title="Join Meeting">
                    <FiVideo size={18} />
                  </a>
                )}
                <button onClick={() => { setSelectedMeeting(m); setViewModal(true); }} className="p-2 bg-slate-50 text-slate-600 rounded-lg" title="View Detail">
                  <FiEye size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-xl overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest">Session Title</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Timeline</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Status</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meetings.length === 0 ? (
                <tr><td colSpan="4" className="p-10 text-center text-slate-400 italic font-medium">No sessions currently scheduled.</td></tr>
              ) : (
                meetings.map((m) => (
                  <tr key={m.id} className={`hover:bg-blue-50/40 transition-colors ${activeHighlight == m.id ? 'blink-effect' : ''}`}>
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                          <FiCalendar size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{m.title}</div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{m.agenda || "No Agenda Provided"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="text-sm font-bold text-slate-700">{formatDate(m.meeting_date)}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">{m.duration || 30} Mins</div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${m.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                        m.status === 'CANCELLED' ? 'bg-rose-100 text-rose-700' : m.status === 'CLOSED' ? 'bg-gray-100 text-gray-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                        {m.status || "SCHEDULED"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-3">
                        {m.meet_link && m.status !== "CANCELLED" && m.status !== "COMPLETED" && m.status !== "CLOSED" && (
                          <a href={m.meet_link} target="_blank" rel="noopener noreferrer" className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:scale-110 transition-all" title="Join Meet">
                            <FiVideo size={18} />
                          </a>
                        )}
                        <button onClick={() => { setSelectedMeeting(m); setViewModal(true); }} className="p-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-white hover:shadow-md transition-all" title="View Detail">
                          <FiEye size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewModal && selectedMeeting && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-[2rem] shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 p-6 sm:p-8 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200">
                  <FiVideo size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 italic">Meeting</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{selectedMeeting.status || "SCHEDULED"}</p>
                </div>
              </div>
              <button onClick={() => { setViewModal(false); setSelectedMeeting(null); }} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-8 max-h-[60vh] sm:max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Subject</label>
                <h2 className="text-2xl font-black text-slate-800 leading-tight">{selectedMeeting.title}</h2>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Timeline</label>
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-2"><FiCalendar className="text-blue-500" /> {formatDate(selectedMeeting.meeting_date)}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Capacity</label>
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-2"><FiClock className="text-blue-500" /> {selectedMeeting.duration || 30} Minute Limit</div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Operational Agenda</label>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-600 font-medium leading-relaxed italic">
                  {selectedMeeting.agenda || "No specific agenda documented for this session."}
                </div>
              </div>

              {selectedMeeting.meet_link && selectedMeeting.status !== "CLOSED" && selectedMeeting.status !== "CANCELLED" && (
                <a href={selectedMeeting.meet_link} target="_blank" rel="noopener noreferrer" className="w-full h-16 bg-blue-600 rounded-2xl flex items-center justify-center gap-3 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-200 hover:scale-105 active:scale-95 transition-all">
                  <FiVideo /> Establish Meeting <FiExternalLink />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyMeetings;
