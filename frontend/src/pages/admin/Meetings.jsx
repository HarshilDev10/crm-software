import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiCalendar,
  FiCheckCircle,
  FiEye,
  FiPlus,
  FiTrash2,
  FiVideo,
  FiXCircle,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const EMPTY_MEETING = {
  title: "",
  agenda: "",
  meeting_date: "",
  meet_link: "",
  meeting_type: "CLIENT",
  participants: [],
};

const Meetings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [createModal, setCreateModal] = useState(false);
  const [viewMeeting, setViewMeeting] = useState(null);
  const [form, setForm] = useState(EMPTY_MEETING);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!highlightId) return;
    navigate(location.pathname, { replace: true, state: {} });
    setActiveHighlight(highlightId);
    const timer = setTimeout(() => setActiveHighlight(null), 7000);
    return () => clearTimeout(timer);
  }, [highlightId, location.pathname, navigate]);

  const fetchMeetings = useCallback(async () => {
    try {
      const res = await api.get("/meetings");
      setMeetings(res.data || []);
    } catch {
      toast.error("Failed to load meetings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
    api
      .get("/users")
      .then((res) => setUsers(res.data || []))
      .catch(() => setUsers([]));
  }, [fetchMeetings]);

  useSocket("meeting:created", fetchMeetings);
  useSocket("meeting:updated", fetchMeetings);
  useSocket("meeting:deleted", fetchMeetings);

  const isMeetingClosed = (meetingDate) => {
    const diffDays = (Date.now() - new Date(meetingDate).getTime()) / (1000 * 60 * 60 * 24);
    return diffDays > 1;
  };

  const toggleParticipant = (userId) => {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(userId)
        ? prev.participants.filter((id) => id !== userId)
        : [...prev.participants, userId],
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "Meeting title is required";
    if (!form.meeting_date) nextErrors.meeting_date = "Date and time are required";
    if (!form.meet_link.trim()) nextErrors.meet_link = "Meeting link is required";
    else if (!/^https?:\/\//.test(form.meet_link.trim())) {
      nextErrors.meet_link = "Link must start with http:// or https://";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      await api.post("/meetings", form);
      toast.success("Meeting scheduled successfully!");
      setCreateModal(false);
      setForm(EMPTY_MEETING);
      fetchMeetings();
    } catch {
      toast.error("Failed to schedule meeting");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/meetings/status/${id}`, { status });
      toast.success(`Meeting marked as ${status.toLowerCase()}`);
      setViewMeeting(null);
      fetchMeetings();
    } catch {
      toast.error("Failed to update meeting status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this meeting?")) return;
    try {
      await api.delete(`/meetings/${id}`);
      toast.success("Meeting deleted!");
      fetchMeetings();
    } catch {
      toast.error("Failed to delete meeting");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading meetings..." />;
  }

  return (
    <div>
      <PageHeader
        title="Meetings"
        subtitle="Schedule team and client meetings with calendar synchronization."
        actions={
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_MEETING);
              setErrors({});
              setCreateModal(true);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <FiPlus size={18} /> Schedule Meeting
          </button>
        }
      />

      {meetings.length === 0 ? (
        <EmptyState title="No meetings scheduled" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {meetings.map((meeting) => {
              const closed = isMeetingClosed(meeting.meeting_date);
              const displayStatus = closed ? "CLOSED" : meeting.status || "SCHEDULED";

              return (
                <div
                  key={meeting.id}
                  className={`bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 ${
                    activeHighlight === meeting.id ? "ring-2 ring-blue-500" : ""
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold text-slate-800">{meeting.title}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <FiCalendar size={12} /> {formatDateTime(meeting.meeting_date)}
                      </p>
                    </div>
                    <Badge>{displayStatus}</Badge>
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    {meeting.meet_link && !closed && meeting.status === "SCHEDULED" && (
                      <a
                        href={meeting.meet_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <FiVideo size={14} /> Join
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewMeeting(meeting)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(meeting.id)}
                      className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Title & Agenda</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4 text-center">Type</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {meetings.map((meeting) => {
                    const closed = isMeetingClosed(meeting.meeting_date);
                    const displayStatus = closed ? "CLOSED" : meeting.status || "SCHEDULED";

                    return (
                      <tr
                        key={meeting.id}
                        className={`hover:bg-slate-50/70 ${
                          activeHighlight === meeting.id ? "bg-blue-50" : ""
                        }`}
                      >
                        <td className="p-4">
                          <div className="font-semibold text-slate-800">{meeting.title}</div>
                          <div className="text-xs text-slate-500 max-w-md truncate">
                            {meeting.agenda || "No agenda provided"}
                          </div>
                        </td>
                        <td className="p-4 text-slate-600 whitespace-nowrap">
                          {formatDateTime(meeting.meeting_date)}
                        </td>
                        <td className="p-4 text-center">
                          <Badge color="indigo">{meeting.meeting_type || "CLIENT"}</Badge>
                        </td>
                        <td className="p-4 text-center">
                          <Badge>{displayStatus}</Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center gap-1.5">
                            {meeting.meet_link && !closed && meeting.status === "SCHEDULED" && (
                              <a
                                href={meeting.meet_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                title="Join Meeting"
                              >
                                <FiVideo size={16} />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setViewMeeting(meeting)}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                              title="View Details"
                            >
                              <FiEye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(meeting.id)}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Delete Meeting"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Schedule Meeting Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => setCreateModal(false)}
        title="Schedule Meeting"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Meeting Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Date & Time *
              </label>
              <input
                type="datetime-local"
                value={form.meeting_date}
                onChange={(e) => setForm({ ...form, meeting_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {errors.meeting_date && (
                <p className="text-xs text-rose-600 mt-1">{errors.meeting_date}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Meeting Type
              </label>
              <select
                value={form.meeting_type}
                onChange={(e) => setForm({ ...form, meeting_type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="CLIENT">Client Meeting</option>
                <option value="INTERNAL">Internal Team</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Meeting Link *
            </label>
            <input
              type="url"
              value={form.meet_link}
              onChange={(e) => setForm({ ...form, meet_link: e.target.value })}
              placeholder="https://meet.google.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
            {errors.meet_link && <p className="text-xs text-rose-600 mt-1">{errors.meet_link}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Agenda
            </label>
            <textarea
              rows={2}
              value={form.agenda}
              onChange={(e) => setForm({ ...form, agenda: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
              Invite Participants ({form.participants.length} selected)
            </label>
            <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
              {users.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-sm cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.participants.includes(u.id)}
                    onChange={() => toggleParticipant(u.id)}
                  />
                  <span className="font-medium text-slate-700">{u.name}</span>
                  <span className="text-xs text-slate-400">({u.email})</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCreateModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Scheduling..." : "Schedule"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View / Manage Meeting Modal */}
      <Modal
        isOpen={Boolean(viewMeeting)}
        onClose={() => setViewMeeting(null)}
        title={viewMeeting?.title || "Meeting Details"}
      >
        {viewMeeting && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge>{viewMeeting.status || "SCHEDULED"}</Badge>
              <span className="text-xs text-slate-500">
                {formatDateTime(viewMeeting.meeting_date)}
              </span>
            </div>

            <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
              {viewMeeting.agenda || "No agenda provided."}
            </p>

            {viewMeeting.meet_link && (
              <a
                href={viewMeeting.meet_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
              >
                <FiVideo size={14} /> Open Meeting Link
              </a>
            )}

            {viewMeeting.status === "SCHEDULED" && (
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(viewMeeting.id, "COMPLETED")}
                  className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FiCheckCircle size={14} /> Mark Completed
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(viewMeeting.id, "CANCELLED")}
                  className="flex-1 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FiXCircle size={14} /> Cancel Meeting
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Meetings;
