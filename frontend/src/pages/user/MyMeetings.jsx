import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiCalendar, FiExternalLink, FiEye, FiVideo } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const MyMeetings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  useEffect(() => {
    if (!highlightId) return;
    navigate(location.pathname, { replace: true, state: {} });
    setActiveHighlight(highlightId);
    const timer = setTimeout(() => setActiveHighlight(null), 7000);
    return () => clearTimeout(timer);
  }, [highlightId, location.pathname, navigate]);

  const fetchMyMeetings = useCallback(async () => {
    try {
      const res = await api.get("/user/meetings");
      setMeetings(res.data || []);
    } catch {
      toast.error("Failed to load meetings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyMeetings();
  }, [fetchMyMeetings]);

  useSocket("meeting:created", fetchMyMeetings);
  useSocket("meeting:updated", fetchMyMeetings);
  useSocket("meeting:deleted", fetchMyMeetings);

  if (loading) {
    return <LoadingSpinner label="Loading your meetings..." />;
  }

  return (
    <div>
      <PageHeader
        title="My Meetings"
        subtitle="View scheduled meetings you are invited to and join directly."
        actions={
          <span className="px-3.5 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-semibold">
            {meetings.length} Scheduled
          </span>
        }
      />

      {meetings.length === 0 ? (
        <EmptyState title="No scheduled meetings" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {meetings.map((meeting) => (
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
                  <Badge>{meeting.status || "SCHEDULED"}</Badge>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  {meeting.meet_link && meeting.status === "SCHEDULED" && (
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
                    onClick={() => setSelectedMeeting(meeting)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Session</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {meetings.map((meeting) => (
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
                      <td className="p-4 text-slate-600">{formatDateTime(meeting.meeting_date)}</td>
                      <td className="p-4 text-center">
                        <Badge>{meeting.status || "SCHEDULED"}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          {meeting.meet_link && meeting.status === "SCHEDULED" && (
                            <a
                              href={meeting.meet_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                              title="Join Meeting"
                            >
                              <FiVideo size={16} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedMeeting(meeting)}
                            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="View Details"
                          >
                            <FiEye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(selectedMeeting)}
        onClose={() => setSelectedMeeting(null)}
        title={selectedMeeting?.title || "Meeting Details"}
      >
        {selectedMeeting && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge>{selectedMeeting.status || "SCHEDULED"}</Badge>
              <span className="text-xs text-slate-500">
                {formatDateTime(selectedMeeting.meeting_date)}
              </span>
            </div>
            <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
              {selectedMeeting.agenda || "No specific agenda documented."}
            </p>
            {selectedMeeting.meet_link && selectedMeeting.status === "SCHEDULED" && (
              <a
                href={selectedMeeting.meet_link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                <FiVideo size={15} /> Join Meeting <FiExternalLink size={14} />
              </a>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyMeetings;
