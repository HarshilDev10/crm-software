import React, { useState } from "react";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import { FiX, FiCheck, FiCalendar, FiTag, FiFileText } from "react-icons/fi";

const CreateEventModal = ({ date, closeModal, refreshEvents }) => {
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("MEETING");
  const [priority, setPriority] = useState("MEDIUM");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title) {
      toast.error("Event title is required");
      return;
    }

    try {
      setLoading(true);
      await api.post("/user/calendar/events", {
        title,
        start_datetime: date,
        end_datetime: date,
        event_type: eventType,
        priority
      });

      toast.success("Event created successfully");
      refreshEvents();
      closeModal();
    } catch (err) {
      console.log(err);
      toast.error("Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
        {/* HEADER */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FiCalendar className="text-blue-600" /> New Event
          </h3>
          <button onClick={closeModal} className="text-slate-400 hover:text-rose-500 transition-colors">
            <FiX size={24} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* DATE DISPLAY */}
          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white flex flex-col items-center justify-center shadow-sm">
              <span className="text-[10px] font-bold text-blue-600 uppercase leading-none">{new Date(date).toLocaleDateString('en-IN', { month: 'short' })}</span>
              <span className="text-lg font-black text-slate-800 leading-none">{new Date(date).getDate()}</span>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Date Selection</p>
              <p className="text-sm font-bold text-slate-700">{new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric' })}</p>
            </div>
          </div>

          {/* TITLE INPUT */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5 mb-1.5 ml-1">
              <FiFileText className="text-blue-500" /> Event Title
            </label>
            <input
              type="text"
              placeholder="E.g. Team Synch or Task Review"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium text-slate-700"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* EVENT TYPE */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5 mb-1.5 ml-1">
                <FiTag className="text-blue-500" /> Type
              </label>
              <select
                className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold text-slate-600"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              >
                <option value="MEETING">Meeting</option>
                <option value="FOLLOWUP">Follow-up</option>
                <option value="REMINDER">Reminder</option>
                <option value="TASK">Task</option>
              </select>
            </div>

            {/* PRIORITY */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5 mb-1.5 ml-1">
                <FiCheck className="text-blue-500" /> Priority
              </label>
              <select
                className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold text-slate-600"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button
            className="px-6 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-200 transition-all active:scale-95"
            onClick={closeModal}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
            onClick={handleCreate}
            disabled={loading}
          >
            {loading ? "Saving..." : "Create Event"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateEventModal;
