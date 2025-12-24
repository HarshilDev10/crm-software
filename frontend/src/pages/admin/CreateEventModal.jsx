import React, { useState } from "react";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";

const CreateEventModal = ({ date, closeModal, refreshEvents }) => {
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("MEETING");
  const [priority, setPriority] = useState("MEDIUM");

  const handleCreate = async () => {
    if (!title) {
      toast.error("Event title is required");
      return;
    }

    try {
      await api.post("/user/calendar/events", {
        title,
        start_datetime: date,
        end_datetime: date,
        event_type: eventType,
        priority
      });

      toast.success("Event created");
      refreshEvents();
      closeModal();
    } catch (err) {
      console.log(err);
      toast.error("Failed to create event");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[380px] rounded-xl p-5">
        <h3 className="text-lg font-semibold mb-4">Create Event</h3>

        <input
          type="text"
          placeholder="Event title"
          className="w-full border p-2 rounded mb-3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <select
          className="w-full border p-2 rounded mb-3"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        >
          <option value="MEETING">Meeting</option>
          <option value="FOLLOWUP">Follow-up</option>
          <option value="REMINDER">Reminder</option>
        </select>

        <select
          className="w-full border p-2 rounded mb-4"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>

        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 bg-gray-500 text-white rounded"
            onClick={closeModal}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded"
            onClick={handleCreate}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateEventModal;
