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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[380px] rounded-xl p-5">
        <h3 className="text-lg font-semibold mb-3">
          {event.title}
        </h3>

        <p className="mb-2">
          <b>Start:</b>{" "}
          {event.start?.toLocaleString()}
        </p>

        {event.end && (
          <p className="mb-2">
            <b>End:</b>{" "}
            {event.end?.toLocaleString()}
          </p>
        )}

        <div className="flex justify-end gap-3 mt-5">
          <button
            className="px-4 py-2 bg-gray-500 text-white rounded"
            onClick={closeModal}
          >
            Close
          </button>

          <button
            className="px-4 py-2 bg-red-600 text-white rounded"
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
