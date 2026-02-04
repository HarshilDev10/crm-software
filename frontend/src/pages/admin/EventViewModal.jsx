import React from "react";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";

const EventViewModal = ({ event, closeModal, refreshEvents }) => {
  const handleDelete = async () => {
    if (!window.confirm("Delete this event?")) return;

    try {
      await api.delete(`/user/calendar/events/${event.id}`);
      toast.success("Event deleted");
      refreshEvents();
      closeModal();
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete event");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-scaleUp">
        <h3 className="text-xl font-bold text-slate-800 mb-4 tracking-tight">
          {event.title}
        </h3>

        <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <p className="text-sm text-slate-600">
            <b className="text-slate-800 font-bold uppercase text-[10px] tracking-wider block mb-0.5">Start Time</b>
            {event.start?.toLocaleString()}
          </p>

          {event.end && (
            <p className="text-sm text-slate-600 border-t border-slate-200 pt-3 mt-3">
              <b className="text-slate-800 font-bold uppercase text-[10px] tracking-wider block mb-0.5">End Time</b>
              {event.end?.toLocaleString()}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors"
            onClick={closeModal}
          >
            Close
          </button>

          <button
            className="px-6 py-2.5 bg-rose-600 text-white font-bold rounded-xl shadow-lg hover:bg-rose-700 hover:scale-105 active:scale-95 transition-all"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventViewModal;
