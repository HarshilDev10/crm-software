import React, { useEffect, useState } from "react";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";
import { FiPlus, FiEye, FiX } from "react-icons/fi";

const Meetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);

  const [createModal, setCreateModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  const [form, setForm] = useState({
    title: "",
    agenda: "",
    meeting_date: "",
    meet_link:"",
    participants: []
  });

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

  const handleCreateMeeting = async (e) => {
    e.preventDefault();

    try {
      await api.post("/meetings", form);
      toast.success("Meeting scheduled successfully");
      setCreateModal(false);
      setForm({
        title: "",
        agenda: "",
        meeting_date: "",
        meet_link:"",
        participants: []
      });
      fetchMeetings();
    } catch (err) {
      console.log(err);
      toast.error("Failed to schedule meeting");
    }
  };

  /* ================= UI ================= */

  return (
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* HEADER */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl mt-4 sm:text-3xl font-bold text-gray-800">
          Meetings
        </h1>
        <p className="text-sm sm:text-base text-gray-500">
          Schedule and manage all meetings
        </p>
      </div>

      <button
        onClick={() => setCreateModal(true)}
        className="inline-flex items-center text-center gap-2 px-4 py-2
                   bg-blue-600 text-white rounded-xl
                   hover:bg-blue-700 transition w-fit"
      >
        <FiPlus />
        Schedule Meeting
      </button>
    </div>

    {/* ================= MOBILE / TABLET – CARD VIEW ================= */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
      {meetings.length === 0 ? (
        <div className="col-span-full text-center py-10 text-gray-500">
          No meetings scheduled
        </div>
      ) : (
        meetings.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-xl p-4 shadow border border-gray-200"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-gray-900 truncate">
                {m.title}
              </h3>

              <span
                className={`px-2 py-1 rounded-full text-xs font-medium
                  ${
                    m.status === "COMPLETED"
                      ? "bg-green-100 text-green-700"
                      : m.status === "CANCELLED"
                      ? "bg-red-100 text-red-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
              >
                {m.status || "SCHEDULED"}
              </span>
            </div>

            <p className="text-sm text-gray-500 mb-1">
              {new Date(m.meeting_date).toLocaleString()}
            </p>

            {m.meet_link && (
              <p className="text-sm text-gray-500 mb-1">
              <a href={m.meet_link} className="text-xs text-blue-600 truncate">
                {m.meet_link}
              </a>
              </p>
            )}

            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => {
                  setSelectedMeeting(m);
                  setViewModal(true);
                }}
                className="flex-1 px-3 py-1 mt-2  text-sm
                           bg-gray-100 rounded-lg
                           hover:bg-gray-200"
              >
                View
              </button>
            </div>
          </div>
        ))
      )}
    </div>

    {/* ================= DESKTOP – TABLE VIEW ================= */}
    <div className="hidden lg:block bg-white rounded-2xl shadow border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-4 text-left">Title</th>
            <th className="p-4 text-center">Date</th>
            <th className="p-4 text-center">Status</th>
            <th className="p-4 text-center">Meet Link</th>
            <th className="p-4 text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {meetings.length === 0 ? (
            <tr>
              <td colSpan="5" className="p-8 text-center text-gray-500">
                No meetings scheduled
              </td>
            </tr>
          ) : (
            meetings.map((m, index) => (
              <tr
                key={m.id}
                className={`border border-gray-100 hover:bg-gray-50 ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50 hover:bg-white"
                }`}
              >
                <td className="p-4 font-medium">{m.title}</td>

                <td className="p-4 text-center">
                  {new Date(m.meeting_date).toLocaleString()}
                </td>

                <td className="p-4 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold
                      ${
                        m.status === "COMPLETED"
                          ? "bg-green-100 text-green-700"
                          : m.status === "CANCELLED"
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                  >
                    {m.status || "SCHEDULED"}
                  </span>
                </td>

                <td className="p-4 text-center truncate max-w-[200px]"><a href={m.meet_link} target="blank" className="px-2 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-500">
                  Join
                </a>
                </td>

                <td className="p-4 text-center">
                  <button
                    onClick={() => {
                      setSelectedMeeting(m);
                      setViewModal(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <FiEye />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>

    {/* ================= CREATE MODAL ================= */}
    {createModal && (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm
                      flex items-center justify-center z-50">
        <div className="bg-white w-full max-w-md sm:max-w-lg
                        rounded-2xl p-6 relative mx-4">
          <button
            className="absolute top-3 right-3 text-gray-500"
            onClick={() => setCreateModal(false)}
          >
            <FiX />
          </button>

          <h2 className="text-xl font-bold mb-4">Schedule Meeting</h2>

          <form className="space-y-4" onSubmit={handleCreateMeeting}>
            <input
              name="title"
              placeholder="Meeting Title"
              value={form.title}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-xl border shadow-sm"
              required
            />

            <textarea
              name="agenda"
              placeholder="Agenda"
              value={form.agenda}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-xl border shadow-sm resize-none"
            />

            <input
              type="datetime-local"
              name="meeting_date"
              value={form.meeting_date}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-xl border shadow-sm"
              required
            />

            <input
              type="url"
              name="meet_link"
              placeholder="Google Meet link"
              value={form.meet_link}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-xl border shadow-sm"
            />

            <div>
              <p className="text-sm font-medium mb-2">Participants</p>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {users.map((u) => (
                  <label key={u.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.participants.includes(u.id)}
                      onChange={() => toggleParticipant(u.id)}
                    />
                    {u.name}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCreateModal(false)}
                className="px-4 py-2 bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-xl"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ================= VIEW MODAL ================= */}
    {viewModal && selectedMeeting && (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm
                      flex items-center justify-center z-50">
        <div className="bg-white w-full max-w-md rounded-2xl p-6 mx-4 relative">
          <button
            className="absolute top-3 right-3 text-gray-500"
            onClick={() => setViewModal(false)}
          >
            <FiX />
          </button>

          <h2 className="text-xl font-bold mb-3">
            {selectedMeeting.title}
          </h2>

          <p className="text-sm text-gray-600 mb-2">
            <strong>Date:</strong>{" "}
            {new Date(selectedMeeting.meeting_date).toLocaleString()}
          </p>

          <p className="text-sm text-gray-600 mb-2">
            <strong>Status:</strong>{" "}
            {selectedMeeting.status || "SCHEDULED"}
          </p>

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
                className="inline-flex px-4 py-2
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

export default Meetings;
