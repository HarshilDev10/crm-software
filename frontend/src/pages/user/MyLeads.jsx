import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { RiAlarmLine, RiChat1Line, RiPhoneLine } from "react-icons/ri";
import { FiSearch, FiEye, FiEdit, FiMail, FiSmartphone } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const MyLeads = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [selectedLead, setSelectedLead] = useState(null);
  const [viewModal, setViewModal] = useState(false);

  const [statusModal, setStatusModal] = useState(false);
  const [statusValue, setStatusValue] = useState("");

  const [callModal, setCallModal] = useState(false);
  const [selectedCallId, setSelectedCallId] = useState(null);
  const [callStatus, setCallStatus] = useState("completed");
  const [callNotes, setCallNotes] = useState("");

  const [followModal, setFollowModal] = useState(false);
  const [followUpForm, setFollowUpForm] = useState({
    followup_type: "CALL",
    followup_date: new Date().toISOString().split("T")[0],
    next_followup_date: "",
    notes: "",
    lead_status: "",
  });

  useEffect(() => {
    if (!highlightId) return;
    navigate(location.pathname, { replace: true, state: {} });
    setActiveHighlight(highlightId);
    const timer = setTimeout(() => setActiveHighlight(null), 7000);
    return () => clearTimeout(timer);
  }, [highlightId, location.pathname, navigate]);

  const fetchLeads = useCallback(async () => {
    try {
      const response = await api.get("/user/leads");
      setLeads(response.data || []);
    } catch {
      toast.error("Failed to load your leads");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useSocket("lead:created", fetchLeads);
  useSocket("lead:updated", fetchLeads);
  useSocket("lead:deleted", fetchLeads);
  useSocket("lead:assigned", fetchLeads);

  const handleViewLead = async (id) => {
    try {
      const res = await api.get(`/leads/${id}`);
      setSelectedLead(res.data);
      setViewModal(true);
    } catch {
      toast.error("Failed to fetch lead details");
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedLead || !statusValue) return;
    try {
      await api.put(`/leads/status/${selectedLead.id}`, { status: statusValue });
      toast.success("Status updated!");
      setStatusModal(false);
      fetchLeads();
      setSelectedLead((prev) => (prev ? { ...prev, lead_status: statusValue } : null));
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleCall = async (lead) => {
    try {
      const res = await api.post("/calls/log", {
        lead_id: lead.id,
        contact_name: lead.name,
        phone: lead.phone,
      });
      setSelectedCallId(res.data.call_id);
      setCallStatus("completed");
      setCallNotes("");
      setCallModal(true);
      const formatted = lead.phone?.startsWith("+") ? lead.phone : `+${lead.phone}`;
      window.location.href = `tel:${formatted}`;
    } catch {
      toast.error("Failed to initiate call log");
    }
  };

  const handleSaveCallDisposition = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/calls/${selectedCallId}/status`, {
        status: callStatus,
        notes: callNotes,
      });
      toast.success("Call disposition saved");
      setCallModal(false);
    } catch {
      toast.error("Failed to save call disposition");
    }
  };

  const handleSendSms = async (lead) => {
    try {
      await api.post("/sms/send", {
        phone: lead.phone,
        lead_name: lead.name,
        message: `Hello ${lead.name}, thanks for showing interest in Script India. Our team will get in touch with you shortly.`,
      });
      toast.success("SMS sent successfully");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to send SMS");
    }
  };

  const openFollowUpModal = (lead) => {
    setSelectedLead(lead);
    setFollowUpForm({
      followup_type: "CALL",
      followup_date: new Date().toISOString().split("T")[0],
      next_followup_date: "",
      notes: "",
      lead_status: lead.lead_status,
    });
    setFollowModal(true);
  };

  const handleSaveFollowUp = async (e) => {
    e.preventDefault();
    try {
      await api.post("/leads/followups", {
        lead_id: selectedLead.id,
        lead_name: selectedLead.name,
        company: selectedLead.company,
        assigned_to: selectedLead.assigned_to,
        ...followUpForm,
      });
      toast.success("Follow-up saved!");
      setFollowModal(false);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save follow-up");
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (lead.name || "").toLowerCase().includes(query) ||
      (lead.company || "").toLowerCase().includes(query) ||
      (lead.email || "").toLowerCase().includes(query) ||
      String(lead.phone || "").toLowerCase().includes(query);

    const matchesStatus = statusFilter === "all" || lead.lead_status === statusFilter;
    const matchesPriority = priorityFilter === "all" || lead.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) {
    return <LoadingSpinner label="Loading your leads..." />;
  }

  return (
    <div>
      <PageHeader
        title="My Leads"
        subtitle="Contact leads, log calls or SMS, and record customer follow-ups."
      />

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-3 justify-between">
        <div className="relative w-full lg:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search leads..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white outline-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Status</option>
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="FOLLOW_UP">Follow Up</option>
            <option value="CONVERTED">Converted</option>
            <option value="LOST">Lost</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>

      {filteredLeads.length === 0 ? (
        <EmptyState title="No assigned leads" description="Leads assigned to you will appear here." />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className={`bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 ${
                  activeHighlight === lead.id ? "ring-2 ring-blue-500" : ""
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{lead.name}</h3>
                    <p className="text-xs text-slate-500">{lead.company || "—"}</p>
                  </div>
                  <Badge>{lead.lead_status}</Badge>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <FiMail size={12} className="text-slate-400" /> {lead.email || "—"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FiSmartphone size={12} className="text-slate-400" /> {lead.phone || "—"}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleCall(lead)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <RiPhoneLine size={14} /> Call
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendSms(lead)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <RiChat1Line size={14} /> SMS
                  </button>
                  <button
                    type="button"
                    onClick={() => openFollowUpModal(lead)}
                    className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <RiAlarmLine size={14} /> Follow-up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleViewLead(lead.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <FiEye size={14} /> View
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Lead</th>
                    <th className="p-4">Contact Details</th>
                    <th className="p-4 text-center">Priority</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4">Added</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className={`hover:bg-slate-50/70 ${
                        activeHighlight === lead.id ? "bg-blue-50" : ""
                      }`}
                    >
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{lead.name}</div>
                        <div className="text-xs text-slate-500">{lead.company || "—"}</div>
                      </td>
                      <td className="p-4 text-xs text-slate-600">
                        <div>{lead.email || "—"}</div>
                        <div className="text-slate-400">{lead.phone || "—"}</div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{lead.priority}</Badge>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{lead.lead_status}</Badge>
                      </td>
                      <td className="p-4 text-slate-500">{formatDate(lead.created_at)}</td>
                      <td className="p-4">
                        <div className="flex justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCall(lead)}
                            className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                            title="Call Lead"
                          >
                            <RiPhoneLine size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendSms(lead)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Send SMS"
                          >
                            <RiChat1Line size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openFollowUpModal(lead)}
                            className="p-2 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
                            title="Log Follow-Up"
                          >
                            <RiAlarmLine size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedLead(lead);
                              setStatusValue(lead.lead_status);
                              setStatusModal(true);
                            }}
                            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            title="Update Status"
                          >
                            <FiEdit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewLead(lead.id)}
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

      {/* View Lead Modal */}
      <Modal
        isOpen={viewModal && Boolean(selectedLead)}
        onClose={() => setViewModal(false)}
        title={selectedLead?.name || "Lead Details"}
        subtitle={selectedLead?.company || ""}
      >
        {selectedLead && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Badge>{selectedLead.lead_status}</Badge>
                <Badge>{selectedLead.priority}</Badge>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatusValue(selectedLead.lead_status);
                  setStatusModal(true);
                }}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Change Status
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Email</p>
                <p className="font-medium text-slate-800">{selectedLead.email || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Phone</p>
                <p className="font-medium text-slate-800">{selectedLead.phone || "—"}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Description</p>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                {selectedLead.description || "No description provided."}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={statusModal}
        onClose={() => setStatusModal(false)}
        title="Update Lead Status"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleStatusUpdate} className="space-y-4">
          <select
            value={statusValue}
            onChange={(e) => setStatusValue(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
          >
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="FOLLOW_UP">Follow Up</option>
            <option value="CONVERTED">Converted</option>
            <option value="LOST">Lost</option>
          </select>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setStatusModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Update
            </button>
          </div>
        </form>
      </Modal>

      {/* Call Disposition Modal */}
      <Modal
        isOpen={callModal}
        onClose={() => setCallModal(false)}
        title="Log Call Outcome"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveCallDisposition} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Call Status
            </label>
            <select
              value={callStatus}
              onChange={(e) => setCallStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            >
              <option value="completed">Completed</option>
              <option value="no_answer">No Answer</option>
              <option value="busy">Busy</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Notes
            </label>
            <textarea
              rows={3}
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              placeholder="Summary of the call..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setCallModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Save Log
            </button>
          </div>
        </form>
      </Modal>

      {/* Follow-Up Modal */}
      <Modal
        isOpen={followModal}
        onClose={() => setFollowModal(false)}
        title={`Log Follow-Up: ${selectedLead?.name || ""}`}
      >
        <form onSubmit={handleSaveFollowUp} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Follow-Up Type
              </label>
              <select
                value={followUpForm.followup_type}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, followup_type: e.target.value })
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="CALL">Call</option>
                <option value="EMAIL">Email</option>
                <option value="MEETING">Meeting</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="SOCIAL">Social Media</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Lead Status
              </label>
              <select
                value={followUpForm.lead_status}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, lead_status: e.target.value })
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="NEW">New</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="FOLLOW_UP">Follow Up</option>
                <option value="CONVERTED">Converted</option>
                <option value="LOST">Lost</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Follow-Up Date
              </label>
              <input
                type="date"
                value={followUpForm.followup_date}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, followup_date: e.target.value })
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Next Follow-Up Date
              </label>
              <input
                type="date"
                value={followUpForm.next_followup_date}
                onChange={(e) =>
                  setFollowUpForm({ ...followUpForm, next_followup_date: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Notes *
            </label>
            <textarea
              rows={3}
              required
              value={followUpForm.notes}
              onChange={(e) => setFollowUpForm({ ...followUpForm, notes: e.target.value })}
              placeholder="What happened during this interaction?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFollowModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Save Follow-Up
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyLeads;
