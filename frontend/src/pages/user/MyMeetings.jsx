import React, { useEffect, useState } from "react";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";
import { FiEye, FiX, FiCalendar } from "react-icons/fi";

const MyMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [viewModal, setViewModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  /* ================= FETCH USER MEETINGS ================= */

  const fetchMyMeetings = async () => {
    try {
      const res = await api.get("/user/meetings");
      setMeetings(res.data);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load meetings");
    }
  };

  const updateStatus = async (id, status) => {
  try {
    await api.put(`/meetings/status/${id}`, { status });
    toast.success(`Meeting ${status.toLowerCase()}`);
    fetchMyMeetings(); // refresh list
  } catch (err) {
    console.log(err);
    toast.error("Failed to update meeting");
  }
};


  useEffect(() => {
    fetchMyMeetings();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Meetings</h1>
          <p className="text-gray-500">
            Meetings you are invited to
          </p>
        </div>
      </div>

      {/* MEETING LIST */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-center">Date & Time</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Meet Link</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {meetings.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  className="p-6 text-center text-gray-500"
                >
                  No meetings assigned to you
                </td>
              </tr>
            ) : (
              meetings.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="p-3 font-medium flex items-center gap-2">
                    <FiCalendar className="text-blue-600" />
                    {m.title}
                  </td>

                  <td className="p-3 text-center">
                    {new Date(m.meeting_date).toLocaleString("en-IN")}
                  </td>

                  <td className="p-3 text-center">
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                      {m.status || "SCHEDULED"}
                    </span>
                  </td>

                  <td className="p-3 text-center">{m.meet_link}</td>

                  <td className="p-3 text-center">
                    <button
                      onClick={() => {
                        setSelectedMeeting(m);
                        setViewModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FiEye size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ================= VIEW MODAL ================= */}
      {viewModal && selectedMeeting && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-[420px] rounded-2xl p-6 relative shadow-xl">

            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setViewModal(false)}
            >
              <FiX size={20} />
            </button>

            <h2 className="text-xl font-bold text-gray-800 mb-3">
              {selectedMeeting.title}
            </h2>

            <p className="text-sm text-gray-600 mb-2">
              <strong>Date:</strong>{" "}
              {new Date(selectedMeeting.meeting_date).toLocaleString("en-IN")}
            </p>

            <p className="text-sm text-gray-600 mb-2">
              <strong>Duration:</strong>{" "}
              {selectedMeeting.duration || 30} minutes
            </p>
            


            {selectedMeeting.status === "SCHEDULED" && (
  <div className="flex gap-3 mt-3">
    <button
      onClick={() => updateStatus(selectedMeeting.id, "COMPLETED")}
      className="px-3 py-1 rounded-lg bg-green-100 text-green-700
                 hover:bg-green-700 hover:text-white text-xs"
    >
      Mark Completed
    </button>

    <button
      onClick={() => updateStatus(selectedMeeting.id, "CANCELLED")}
      className="px-3 py-1 rounded-lg bg-red-100 text-red-700
                 hover:bg-red-700 hover:text-white text-xs"
    >
      Cancel
    </button>
  </div>
)}


            <p className="text-sm text-gray-600">
              <strong>Agenda:</strong>{" "}
              {selectedMeeting.agenda || "—"}
            </p>
            {selectedMeeting.meet_link && (
  <div className="mt-4">
    <a
      href={selectedMeeting.meet_link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2
                 bg-blue-600 text-white rounded-lg
                 hover:bg-blue-700 transition"
    >
      Join Google Meet
    </a>
  </div>
)}
          </div>
          
        </div>
      )}
    </div>
  );
};

export default MyMeetings;
