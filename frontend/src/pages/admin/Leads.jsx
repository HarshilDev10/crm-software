import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiEdit,
  FiTrash2,
  FiSearch,
  FiPlus,
  FiUserPlus,
  FiEye,
  FiMail,
  FiPhone,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ExportToExcel from "../../components/admin/ExportToExcel";

const EMPTY_LEAD = {
  name: "",
  company: "",
  email: "",
  phone: "",
  lead_source: "WEBSITE",
  lead_status: "NEW",
  priority: "MEDIUM",
  description: "",
  assigned_to: "",
};

const Leads = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_LEAD);
  const [formErrors, setFormErrors] = useState({});

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignLeadId, setAssignLeadId] = useState(null);
  const [assignUserId, setAssignUserId] = useState("");

  const [viewLead, setViewLead] = useState(null);

  useEffect(() => {
    if (!highlightId) return;
    navigate(location.pathname, { replace: true, state: {} });
    setActiveHighlight(highlightId);
    const timer = setTimeout(() => setActiveHighlight(null), 7000);
    return () => clearTimeout(timer);
  }, [highlightId, location.pathname, navigate]);

  const fetchLeads = useCallback(async () => {
    try {
      const response = await api.get("/leads");
      setLeads(response.data || []);
    } catch {
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data || []);
    } catch {
      // Dropdown can fall back cleanly if employees fail to load
    }
  }, []);

  useEffect(() => {
    fetchLeads();
    fetchUsers();
  }, [fetchLeads, fetchUsers]);

  useSocket("lead:created", fetchLeads);
  useSocket("lead:updated", fetchLeads);
  useSocket("lead:deleted", fetchLeads);
  useSocket("lead:assigned", fetchLeads);

  const filteredLeads = leads.filter((lead) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (lead.name || "").toLowerCase().includes(query) ||
      (lead.company || "").toLowerCase().includes(query) ||
      (lead.email || "").toLowerCase().includes(query) ||
      String(lead.phone || "").toLowerCase().includes(query) ||
      String(lead.id).includes(query);

    const matchesStatus = statusFilter === "all" || lead.lead_status === statusFilter;
    const matchesPriority = priorityFilter === "all" || lead.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredLeads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeads.map((lead) => lead.id));
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_LEAD);
    setFormErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (lead) => {
    const cleanPhone = lead.phone?.startsWith("+91") ? lead.phone.slice(3) : lead.phone || "";
    setEditingId(lead.id);
    setForm({
      name: lead.name || "",
      company: lead.company || "",
      email: lead.email || "",
      phone: cleanPhone,
      lead_source: lead.lead_source || "OTHER",
      lead_status: lead.lead_status || "NEW",
      priority: lead.priority || "LOW",
      description: lead.description || "",
      assigned_to: lead.assigned_to || "",
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = "Full name is required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Invalid email format";
    }
    if (!form.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(form.phone.replace(/\s/g, ""))) {
      errors.phone = "Phone number must be 10 digits";
    }
    if (!form.lead_source) errors.lead_source = "Lead source is required";
    if (!form.lead_status) errors.lead_status = "Lead status is required";
    if (!form.priority) errors.priority = "Priority is required";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      ...form,
      name: form.name.trim(),
      phone: `+91${form.phone.replace(/\s/g, "")}`,
      assigned_to: form.assigned_to || null,
    };

    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/leads/${editingId}`, payload);
        toast.success("Lead updated successfully!");
      } else {
        await api.post("/leads", payload);
        toast.success("Lead added successfully!");
      }
      setFormModalOpen(false);
      fetchLeads();
    } catch {
      toast.error("Failed to save lead");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;
    try {
      await api.delete(`/leads/${id}`);
      toast.success("Lead deleted successfully!");
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      fetchLeads();
    } catch {
      toast.error("Failed to delete lead");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected lead(s)?`)) return;
    try {
      await api.post("/leads/delete_many", { ids: selectedIds });
      toast.success("Selected leads deleted!");
      setSelectedIds([]);
      fetchLeads();
    } catch {
      toast.error("Failed to delete selected leads");
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignUserId) {
      toast.error("Please select an employee");
      return;
    }

    try {
      await api.put(`/leads/assign/${assignLeadId}`, { assigned_to: Number(assignUserId) });
      toast.success("Lead assigned successfully!");
      setAssignModalOpen(false);
      fetchLeads();
    } catch {
      toast.error("Failed to assign lead");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading leads..." />;
  }

  return (
    <div>
      <PageHeader
        title="Leads Management"
        subtitle="Capture, assign, and track customer leads through conversion."
        actions={
          <>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <FiTrash2 size={16} /> Delete ({selectedIds.length})
              </button>
            )}
            <ExportToExcel apiUrl="/export/leads" filename="Leads_Report" buttonText="Export" />
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <FiPlus size={18} /> Add Lead
            </button>
          </>
        }
      />

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-3 justify-between">
        <div className="relative w-full lg:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, company, email, phone..."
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
        <EmptyState title="No leads found" description="Try clearing filters or add a new lead." />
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
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">{lead.name}</h3>
                    <p className="text-xs text-slate-500">{lead.company || "—"}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge>{lead.lead_status}</Badge>
                    <Badge>{lead.priority}</Badge>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <FiMail size={12} className="text-slate-400" /> {lead.email || "—"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FiPhone size={12} className="text-slate-400" /> {lead.phone || "—"}
                  </div>
                  <div>
                    <span className="text-slate-400">Assigned:</span>{" "}
                    <span className="font-medium">{lead.assigned_user_name || "Unassigned"}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setViewLead(lead)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAssignLeadId(lead.id);
                      setAssignUserId(lead.assigned_to || "");
                      setAssignModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold"
                  >
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(lead)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(lead.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"
                  >
                    Delete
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
                    <th className="p-4 w-10">
                      <input
                        type="checkbox"
                        checked={
                          filteredLeads.length > 0 && selectedIds.length === filteredLeads.length
                        }
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="p-4">Lead</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Source</th>
                    <th className="p-4">Assigned To</th>
                    <th className="p-4 text-center">Priority</th>
                    <th className="p-4 text-center">Status</th>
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
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(lead.id)}
                          onChange={() => toggleSelect(lead.id)}
                        />
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{lead.name}</div>
                        <div className="text-xs text-slate-500">{lead.company || "—"}</div>
                      </td>
                      <td className="p-4 text-xs text-slate-600">
                        <div>{lead.email || "—"}</div>
                        <div className="text-slate-400">{lead.phone || "—"}</div>
                      </td>
                      <td className="p-4 text-xs font-semibold text-slate-600">
                        {lead.lead_source}
                      </td>
                      <td className="p-4">
                        {lead.assigned_user_name ? (
                          <span className="text-sm font-medium text-slate-700">
                            {lead.assigned_user_name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{lead.priority}</Badge>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{lead.lead_status}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewLead(lead)}
                            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                            title="View Details"
                          >
                            <FiEye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAssignLeadId(lead.id);
                              setAssignUserId(lead.assigned_to || "");
                              setAssignModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            title="Assign Employee"
                          >
                            <FiUserPlus size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(lead)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Edit Lead"
                          >
                            <FiEdit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(lead.id)}
                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete Lead"
                          >
                            <FiTrash2 size={16} />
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

      {/* Add / Edit Lead Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingId ? "Edit Lead" : "Add New Lead"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {formErrors.name && <p className="text-xs text-rose-600 mt-1">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Company
              </label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {formErrors.email && <p className="text-xs text-rose-600 mt-1">{formErrors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Phone (10 digits) *
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="9876543210"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              />
              {formErrors.phone && <p className="text-xs text-rose-600 mt-1">{formErrors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Source
              </label>
              <select
                value={form.lead_source}
                onChange={(e) => setForm({ ...form, lead_source: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="WEBSITE">Website</option>
                <option value="CALL">Call</option>
                <option value="EMAIL">Email</option>
                <option value="SOCIAL">Social</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Status
              </label>
              <select
                value={form.lead_status}
                onChange={(e) => setForm({ ...form, lead_status: e.target.value })}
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
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            {editingId && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Assigned Employee
                </label>
                <select
                  value={form.assigned_to || ""}
                  onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : editingId ? "Update Lead" : "Save Lead"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Employee Modal */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Assign Lead"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Select Employee
            </label>
            <select
              value={assignUserId}
              onChange={(e) => setAssignUserId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
            >
              <option value="">Choose an employee...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Assign Lead
            </button>
          </div>
        </form>
      </Modal>

      {/* View Lead Modal */}
      <Modal
        isOpen={Boolean(viewLead)}
        onClose={() => setViewLead(null)}
        title={viewLead?.name || "Lead Details"}
        subtitle={viewLead?.company || ""}
      >
        {viewLead && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge>{viewLead.lead_status}</Badge>
              <Badge>{viewLead.priority}</Badge>
              <Badge color="slate">{viewLead.lead_source}</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Email</p>
                <p className="font-medium text-slate-800">{viewLead.email || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Phone</p>
                <p className="font-medium text-slate-800">{viewLead.phone || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Assigned To</p>
                <p className="font-medium text-slate-800">
                  {viewLead.assigned_user_name || "Unassigned"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Created</p>
                <p className="font-medium text-slate-800">{formatDateTime(viewLead.created_at)}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Description</p>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                {viewLead.description || "No description provided."}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Leads;
