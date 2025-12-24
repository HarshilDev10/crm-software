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
    duration: 30,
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
        duration: 30,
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
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Meetings</h1>

        <button
          onClick={() => setCreateModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl flex items-center gap-2 hover:bg-blue-700"
        >
          <FiPlus /> Schedule Meeting
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-center">Date</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Meet Link</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {meetings.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  No meetings scheduled
                </td>
              </tr>
            ) : (
              meetings.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="p-3 font-medium">{m.title}</td>
                  <td className="p-3 text-center">
                    {new Date(m.meeting_date).toLocaleString()}
                  </td>
                  <td className="p-3 text-center">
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
  {m.status}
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[450px] rounded-xl p-6 relative">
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
                className="w-full px-3 py-2 border rounded"
                required
              />

              <textarea
                name="agenda"
                placeholder="Agenda"
                value={form.agenda}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded"
              />

              <input
                type="datetime-local"
                name="meeting_date"
                value={form.meeting_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded"
                required
              />

              <input
                type="number"
                name="duration"
                value={form.duration}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded"
              />
              <div>
  <label className="text-sm font-medium text-gray-700">
    Google Meet Link
  </label>
  <input
    type="url"
    name="meet_link"
    placeholder="https://meet.google.com/xxx-xxxx-xxx"
    value={form.meet_link}
    onChange={(e) =>
      setForm({ ...form, meet_link: e.target.value })
    }
    className="w-full mt-1 px-4 py-2 rounded-xl shadow-md
               focus:ring-2 focus:ring-blue-300"
  />
</div>


              <div>
                <p className="text-sm font-medium mb-2">Participants</p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {users.map((u) => (
                    <label key={u.id} className="flex items-center gap-2">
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

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded"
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[420px] rounded-xl p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-500"
              onClick={() => setViewModal(false)}
            >
              <FiX />
            </button>

            <h2 className="text-xl font-bold mb-3">
              {selectedMeeting.title}
            </h2>

            <p className="text-gray-600 mb-2">
              <strong>Date:</strong>{" "}
              {new Date(selectedMeeting.meeting_date).toLocaleString()}
            </p>

            <p className="text-gray-600 mb-2">
              <strong>Status:</strong>{" "}
              {selectedMeeting.status || "SCHEDULED"}
            </p>

            <p className="text-gray-600">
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

export default Meetings;
