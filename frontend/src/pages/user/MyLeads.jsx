<<<<<<< HEAD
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
=======
import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { RiAlarmLine, RiChat1Line, RiPhoneLine } from "react-icons/ri";
import { FiSearch, FiFilter, FiLayers, FiEye, FiX, FiEdit, FiSmartphone, FiMail } from "react-icons/fi";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const MyLeads = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
<<<<<<< HEAD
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
=======
  const [activeHighlight, setActiveHighlight] = useState(highlightId);
  const processedHighlight = useRef(null);

  useEffect(() => {
    if (highlightId && processedHighlight.current !== highlightId) {
      processedHighlight.current = highlightId;
      setActiveHighlight(highlightId);

      const timer = setTimeout(() => {
        setActiveHighlight(null);
        // Clear highlightId from location state
        navigate(location.pathname, { replace: true, state: {} });
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [highlightId, location.pathname, navigate]);

  const [leads, setLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [viewModal, setViewModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [statusModal, setStatusModal] = useState(false);
  const [statusValue, setStatusValue] = useState("");
  const [activeLeads, setActiveLeads] = useState([]);
  const [followModal, setFollowModal] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [callStatus, setCallStatus] = useState("completed");
  const [callNotes, setCallNotes] = useState("");
  const [selectedCallId, setSelectedCallId] = useState(null);

  const [followUpForm, setFollowUpForm] = useState({
    followup_type: "",
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    followup_date: new Date().toISOString().split("T")[0],
    next_followup_date: "",
    notes: "",
    lead_status: "",
  });

<<<<<<< HEAD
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

=======
  const fetchLeads = async () => {
    try {
      const response = await api.get("/user/leads", { withCredentials: true });
      setLeads(response.data);
    } catch (err) {
      console.log("Error Fetching Data!", err);
    }
  };

  const fetchActiveReports = async () => {
    try {
      const res = await api.get("/reports/active");
      setActiveLeads(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchActiveReports();
  }, []);

  // ✅ Real-time Socket Updates
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  useSocket("lead:created", fetchLeads);
  useSocket("lead:updated", fetchLeads);
  useSocket("lead:deleted", fetchLeads);
  useSocket("lead:assigned", fetchLeads);

<<<<<<< HEAD
  const handleViewLead = async (id) => {
=======
  useEffect(() => {
    if (activeHighlight) {
      const timer = setTimeout(() => {
        const elements = document.querySelectorAll('.blink-effect');
        const visibleElement = Array.from(elements).find(el => el.offsetParent !== null);
        if (visibleElement) {
          visibleElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        // Reset processed ref to allow highlighting the same item again if navigated back
        processedHighlight.current = null;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeHighlight, leads]);

  const handleView = async (id) => {
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    try {
      const res = await api.get(`/leads/${id}`);
      setSelectedLead(res.data);
      setViewModal(true);
<<<<<<< HEAD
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
=======
    } catch (err) {
      console.log(err);
      toast.error("Failed to fetch lead details!");
    }
  };

  const updateLeadStatus = async () => {
    try {
      await api.put(`/leads/status/${selectedLead.id}`, {
        status: statusValue
      });
      toast.success("Status Updated!");
      setStatusModal(false);
      fetchLeads();
      handleView(selectedLead.id);
    } catch (err) {
      console.log(err);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      toast.error("Failed to update status");
    }
  };

<<<<<<< HEAD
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
=======
  const handleCall = async (item) => {
    try {
      const res = await api.post("/calls/log", {
        lead_id: item.id,
        contact_name: item.name,
        phone: item.phone
      });
      setSelectedCallId(res.data.call_id);
      setShowCallModal(true);
      const phone = item.phone.startsWith("+") ? item.phone : `+${item.phone}`;
      window.location.href = `tel:${phone}`;
    } catch (err) {
      console.error("Call log failed", err);
    }
  };

  const handleUpdateCall = async () => {
    try {
      await api.put(`/calls/${selectedCallId}/status`, {
        status: callStatus,
        notes: callNotes
      });
      toast.success("Call disposition saved");
      setShowCallModal(false);
      setCallNotes("");
      setCallStatus("completed");
    } catch (err) {
      console.error("Failed to update call", err);
      toast.error("Failed to update call status");
    }
  };

  const sendSms = async (lead) => {
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    try {
      await api.post("/sms/send", {
        phone: lead.phone,
        lead_name: lead.name,
<<<<<<< HEAD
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
=======
        message: `Hello ${lead.name}, thanks for showing interest in Script India. Our team will get in touch with you shortly.`
      });
      toast.success("SMS sent successfully");
    } catch (err) {
      console.error("SMS ERROR:", err.response?.data || err.message);
      toast.error("Failed to send SMS");
    }
  };

  const openFollowModal = (lead) => {
    setSelectedLead(lead);
    setFollowUpForm({
      followup_type: "",
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      followup_date: new Date().toISOString().split("T")[0],
      next_followup_date: "",
      notes: "",
      lead_status: lead.lead_status,
    });
    setFollowModal(true);
  };

<<<<<<< HEAD
=======
  const handleFollowUpInputChange = (e) => {
    const { name, value } = e.target;
    setFollowUpForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  const handleSaveFollowUp = async (e) => {
    e.preventDefault();
    try {
      await api.post("/leads/followups", {
        lead_id: selectedLead.id,
        lead_name: selectedLead.name,
        company: selectedLead.company,
<<<<<<< HEAD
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
=======
        followup_type: followUpForm.followup_type,
        assigned_to: selectedLead.assigned_to,
        followup_date: followUpForm.followup_date,
        next_followup_date: followUpForm.next_followup_date,
        notes: followUpForm.notes,
        lead_status: followUpForm.lead_status,
      });
      toast.success("Follow up saved");
      setFollowModal(false);
      fetchLeads();
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.details || err.response?.data?.error || "Failed to save follow up";
      toast.error(errorMessage);
    }
  };

  const filteredLeads = leads.filter((item) => {
    const searchLow = searchTerm.toLowerCase();
    const matchesSearch =
      (item.name || "").toLowerCase().includes(searchLow) ||
      (item.company || "").toLowerCase().includes(searchLow) ||
      (item.email || "").toLowerCase().includes(searchLow) ||
      (item.phone || "").toString().toLowerCase().includes(searchLow);

    const matchesStatus = statusFilter === "all" ? true : item.lead_status === statusFilter;
    const matchesPriority = priorityFilter === "all" ? true : item.priority === priorityFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            My Assigned Leads
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Manage and track your leads efficiently.</p>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search leads by name, email, company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="relative min-w-[140px]">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-8 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 appearance-none"
            >
              <option value="all">All Status</option>
              <option value="NEW">New</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="FOLLOW_UP">Follow Up</option>
              <option value="CONVERTED">Converted</option>
              <option value="LOST">Lost</option>
            </select>
          </div>

          <div className="relative min-w-[140px]">
            <FiLayers className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full pl-8 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 appearance-none"
            >
              <option value="all">All Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>
      </div>

      {/* MOBILE LIST VIEW */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {filteredLeads.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-400">
            No leads matching your criteria.
          </div>
        ) : (
          filteredLeads.map((item, index) => (
            <div
              key={item.id}
              className={`glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp ${activeHighlight == item.id ? 'blink-effect' : ''}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-800 text-lg line-clamp-1">{item.name}</h3>
                  <p className="text-xs text-slate-400 font-medium">ID: {item.id} • {item.company || "No Company"}</p>
                </div>
                <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${item.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' :
                  item.lead_status === 'LOST' ? 'bg-rose-100 text-rose-700' :
                    item.lead_status === 'FOLLOW_UP' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-600'
                  }`}>
                  {item.lead_status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Priority</label>
                  <div className={`text-xs font-bold ${item.priority === 'URGENT' ? 'text-rose-600' :
                    item.priority === 'HIGH' ? 'text-amber-600' : 'text-slate-600'
                    }`}>{item.priority}</div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Source</label>
                  <div className="text-xs font-bold text-slate-600 truncate">{item.lead_source}</div>
                </div>
              </div>

              <div className="space-y-2 mb-4 pt-3 border-t border-slate-50">
                <div className="flex items-center gap-3 text-xs text-slate-600">
                  <FiSmartphone className="text-slate-400" />
                  <div className="flex gap-3">
                    <a href={`tel:${item.phone}`} className="hover:text-blue-600 hover:underline transition-all">
                      {item.phone}
                    </a>
                    <a href={`sms:${item.phone}`} className="text-purple-600 font-bold hover:underline md:hidden" title="Direct SMS">
                      SMS
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 truncate">
                  <FiMail className="text-slate-400" /> {item.email}
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-50 justify-between">
                <div className="flex gap-2">
                  <button onClick={() => openFollowModal(item)} className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm" title="Follow Up">
                    <RiAlarmLine size={18} />
                  </button>
                  <button onClick={() => handleCall(item)} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm" title="Call">
                    <RiPhoneLine size={18} />
                  </button>
                  <a href={`sms:${item.phone}`} className="p-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white transition-all shadow-sm md:hidden" title="Direct SMS">
                    <RiChat1Line size={18} />
                  </a>
                  <button onClick={() => sendSms(item)} className="hidden md:flex p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all shadow-sm" title="API SMS">
                    <FiMail size={18} />
                  </button>
                </div>
                <button onClick={() => handleView(item.id)} className="px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 font-bold text-xs flex items-center gap-1 hover:bg-blue-50 hover:text-blue-600 transition-all">
                  <FiEye /> View
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-sm">Lead Info</th>
                <th className="p-4 font-semibold text-sm">Contact Details</th>
                <th className="p-4 font-semibold text-sm text-center">Status</th>
                <th className="p-4 font-semibold text-sm text-center">Priority</th>
                <th className="p-4 font-semibold text-sm text-center">Actions</th>
                <th className="p-4 font-semibold text-sm text-center">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-400 italic">No leads found.</td>
                </tr>
              ) : (
                filteredLeads.map((item, index) => (
                  <tr key={item.id} className={`hover:bg-blue-50/40 transition-colors ${activeLeads.includes(item.id) ? "bg-blue-50/70" : ""} ${activeHighlight == item.id ? 'blink-effect' : ''}`}>
                    <td className="p-4">
                      <div className="font-bold text-slate-800">{item.name}</div>
                      <div className="text-xs text-slate-400">{item.company || "No Company"} • {item.lead_source}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <a href={`tel:${item.phone}`} className="text-sm text-slate-700 font-bold hover:text-blue-600 hover:underline">
                          {item.phone}
                        </a>
                        <a href={`sms:${item.phone}`} className="text-[10px] font-black text-purple-600 hover:underline md:hidden">
                          SMS
                        </a>
                      </div>
                      <div className="text-xs text-slate-400">{item.email}</div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' :
                        item.lead_status === 'LOST' ? 'bg-rose-100 text-rose-700' :
                          item.lead_status === 'FOLLOW_UP' ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-100 text-slate-600'
                        }`}>
                        {item.lead_status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-bold ${item.priority === 'URGENT' ? 'bg-rose-50 text-rose-600' :
                        item.priority === 'HIGH' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'
                        }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openFollowModal(item)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Follow Up"><RiAlarmLine size={18} /></button>
                        <button onClick={() => handleCall(item)} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors" title="Call"><RiPhoneLine size={18} /></button>
                        <a href={`sms:${item.phone}`} className="md:hidden p-2 text-purple-500 hover:bg-purple-50 rounded-lg transition-colors" title="Direct SMS"><RiChat1Line size={18} /></a>
                        <button onClick={() => sendSms(item)} className="hidden md:flex p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors" title="API SMS"><FiMail size={18} /></button>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button onClick={() => handleView(item.id)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="View Details">
                        <FiEye size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewModal && selectedLead && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Lead Detail</h2>
              <button onClick={() => setViewModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-4 sm:p-8 max-h-[60vh] sm:max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Lead ID</label>
                  <p className="text-lg font-black text-slate-800">#{selectedLead.id}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Creation Date</label>
                  <p className="text-sm font-bold text-slate-700">{formatDate(selectedLead.created_at)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Status</label>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${selectedLead.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}>{selectedLead.lead_status}</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm text-center">
                  <button onClick={() => setStatusModal(true)} className="w-full h-full flex flex-col items-center justify-center text-blue-600 hover:scale-105 transition-all">
                    <FiEdit size={16} />
                    <span className="text-[10px] font-bold mt-1">Update Status</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Subject Information</label>
                    <h3 className="text-2xl font-bold text-slate-800">{selectedLead.name}</h3>
                    <p className="text-slate-500 font-medium">{selectedLead.company || "Independent Entity"}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-slate-100 bg-white">
                      <FiSmartphone className="text-blue-500 mb-2" />
                      <div className="flex items-center gap-3">
                        <a href={`tel:${selectedLead.phone}`} className="text-sm font-black text-slate-800 hover:underline hover:text-blue-600">
                          {selectedLead.phone}
                        </a>
                        <a href={`sms:${selectedLead.phone}`} className="text-xs font-black text-purple-600 hover:underline md:hidden">
                          SMS
                        </a>
                      </div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Primary Contact</label>
                    </div>
                    <div className="p-4 rounded-xl border border-slate-100 bg-white">
                      <FiMail className="text-indigo-500 mb-2" />
                      <p className="text-sm font-bold text-slate-700 truncate">{selectedLead.email}</p>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Lead Source & Priority</label>
                    <div className="flex gap-3">
                      <div className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">{selectedLead.lead_source}</div>
                      <div className={`px-4 py-2 rounded-xl text-xs font-bold ${selectedLead.priority === 'URGENT' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}>{selectedLead.priority} Priority</div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Contextual Notes</label>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed min-h-[100px]">
                      {selectedLead.description || "No description provided for this lead."}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-end">
              <button onClick={() => setViewModal(false)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                Dismiss Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {statusModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[60] animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">Change Deployment Status</h3>
            </div>
            <div className="p-6">
              <label className="text-xs font-bold text-slate-400 uppercase block mb-2">Select Target Status</label>
              <select
                value={statusValue}
                onChange={(e) => setStatusValue(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-600"
              >
                <option value="">Choose Status...</option>
                <option value="NEW">New Lead</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="FOLLOW_UP">Follow Up Required</option>
                <option value="CONVERTED">Converted to Client</option>
                <option value="LOST">Lost Opportunity</option>
              </select>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setStatusModal(false)} className="px-5 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancel</button>
              <button onClick={updateLeadStatus} className="px-6 py-2 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-105 transition-all">Apply Status</button>
            </div>
          </div>
        </div>
      )}

      {/* FOLLOW UP MODAL */}
      {followModal && selectedLead && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <RiAlarmLine className="text-blue-600" /> Schedule Follow Up
              </h2>
              <button onClick={() => setFollowModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <form className="p-4 sm:p-6 space-y-4 max-h-[60vh] sm:max-h-[80vh] overflow-y-auto custom-scrollbar" onSubmit={handleSaveFollowUp}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Type</label>
                  <select name="followup_type" value={followUpForm.followup_type} onChange={handleFollowUpInputChange} className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-600 text-sm" required>
                    <option value="">Select...</option>
                    <option value="CALL">Phone Call</option>
                    <option value="MEETING">In-Person Meeting</option>
                    <option value="EMAIL">Email Sent</option>
                    <option value="WHATSAPP">WhatsApp</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Target Status</label>
                  <select name="lead_status" value={followUpForm.lead_status} onChange={handleFollowUpInputChange} className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-600 text-sm">
                    <option value="FOLLOW_UP">Follow Up</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="CONVERTED">Converted</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Current Date</label>
                  <input type="date" name="followup_date" value={followUpForm.followup_date} onChange={handleFollowUpInputChange} className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-600" required />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Next Follow Up</label>
                  <input type="date" name="next_followup_date" value={followUpForm.next_followup_date} onChange={handleFollowUpInputChange} className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-600" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Execution Notes</label>
                <textarea name="notes" value={followUpForm.notes} onChange={handleFollowUpInputChange} rows={3} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100 text-sm font-medium text-slate-600 resize-none" placeholder="What happened during this contact?" required />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setFollowModal(false)} className="px-6 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancel</button>
                <button type="submit" className="px-8 py-2 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-105 transition-all">Follow Up</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CALL LOG MODAL */}
      {showCallModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="p-6 border-b border-slate-100 bg-emerald-50 text-emerald-800 flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2"> <RiPhoneLine size={20} /> Active Call Disposition</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Outcome</label>
                <select value={callStatus} onChange={(e) => setCallStatus(e.target.value)} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-600 outline-none">
                  <option value="completed">Call Completed</option>
                  <option value="busy">Busy / Receive later</option>
                  <option value="no_answer">No Answer</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Call Notes</label>
                <textarea value={callNotes} onChange={(e) => setCallNotes(e.target.value)} placeholder="Summary of the conversation..." rows={3} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-sm" />
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button onClick={handleUpdateCall} className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg hover:bg-emerald-700 transition-all">Complete</button>
            </div>
          </div>
        </div>
      )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

export default MyLeads;
