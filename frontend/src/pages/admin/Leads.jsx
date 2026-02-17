import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiEdit, FiTrash, FiSearch, FiFilter, FiPlus, FiUser, FiMail, FiPhone, FiBriefcase, FiX, FiCheckCircle, FiInfo, FiTag, FiEye, FiCalendar } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import ExportToExcel from "../../components/admin/ExportToExcel";

const Leads = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [activeHighlight, setActiveHighlight] = useState(null);

  useEffect(() => {
    if (highlightId) {
      // Immediately clear the location state to prevent re-highlight on refresh
      navigate(location.pathname, { replace: true, state: {} });
      setActiveHighlight(highlightId);

      // Stop the highlight after 7 seconds
      const timer = setTimeout(() => {
        setActiveHighlight(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [highlightId, location.pathname, navigate]);

  const [leads, setLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedLeadID, setSelectedLeadID] = useState(null);
  const [assignUserId, setAssignUserId] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [editLeadId, setEditLeadId] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewLeadData, setViewLeadData] = useState(null);

  const [form, setformData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    lead_source: "",
    lead_status: "",
    priority: "",
    description: "",
    assigned_to: null,
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Validation errors
  const [formErrors, setFormErrors] = useState({});

  //SELECTED DELETE
  const [selectedIds, setSelectedIds] = useState([]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const fetchLeads = async () => {
    try {
      const response = await api.get("/leads");
      setLeads(response.data);
    } catch (err) {
      console.log("Error Fetching Data!", err);
    }
  };

  const filteredLeads = leads.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.phone).toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.lead_source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.lead_status.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ? true : item.lead_status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" ? true : item.priority === priorityFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredLeads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeads.map((l) => l.id));
    }
  };

  const deleteSelected = async () => {
    if (!window.confirm("Delete selected leads?")) return;

    try {
      await api.post("/leads/delete_many", {
        ids: selectedIds,
      });

      toast.success("Selected leads deleted!");
      fetchLeads();
      setSelectedIds([]);
    } catch (err) {
      console.log(err);
    }
  };

  const handleEdit = (lead) => {
    setIsEdit(true);
    setEditLeadId(lead.id);

    // Strip +91 prefix when loading phone number for editing
    const phoneWithoutPrefix = lead.phone?.startsWith('+91')
      ? lead.phone.substring(3)
      : lead.phone;

    setformData({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: phoneWithoutPrefix,
      lead_source: lead.lead_source,
      lead_status: lead.lead_status,
      priority: lead.priority,
      description: lead.description || "",
      assigned_to: lead.assigned_to || null,
    });

    setFormErrors({});
    setModalOpen(true);
  };

  const handleViewLead = (lead) => {
    setViewLeadData(lead);
    setViewModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};

    if (!form.name.trim()) {
      errors.name = "Full name is required";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Invalid email format";
    }

    if (!form.phone.trim()) {
      errors.phone = "Contact number is required";
    } else if (!/^[0-9]{10}$/.test(form.phone.replace(/\s/g, ''))) {
      errors.phone = "Phone number must be exactly 10 digits";
    }

    if (!form.lead_source) {
      errors.lead_source = "Lead source is required";
    }

    if (!form.lead_status) {
      errors.lead_status = "Lead status is required";
    }

    if (!form.priority) {
      errors.priority = "Priority is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix validation errors");
      return;
    }

    try {
      // Prepend +91 to phone number before sending to backend
      const dataToSubmit = {
        ...form,
        phone: `+91${form.phone.replace(/\s/g, '')}`
      };

      if (isEdit) {
        await api.put(`/leads/${editLeadId}`, dataToSubmit);
        toast.success("Lead Updated Successfully!");
      } else {
        await api.post("/leads", dataToSubmit);
        toast.success("Lead Added Successfully!");
      }

      setformData({
        name: "",
        company: "",
        email: "",
        phone: "",
        lead_source: "",
        lead_status: "",
        priority: "",
        description: "",
        assigned_to: null,
      });

      setFormErrors({});
      setIsEdit(false);
      setEditLeadId(null);
      setModalOpen(false);
      fetchLeads();
    } catch (err) {
      console.log(err);
      toast.error("Something went wrong!");
    }
  };

  const handleChange = (e) => {
    setformData({ ...form, [e.target.name]: e.target.value });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete?")) {
      return;
    }

    try {
      await api.delete(`/leads/${id}`);
      toast.success("Lead Deleted Successfully!");
      fetchLeads();
    } catch (err) {
      toast.error("Error Deleting Leads!");
      console.log(err);
    }
  };

  const handleAddLead = () => {
    setIsEdit(false);
    setEditLeadId(null);

    setformData({
      name: "",
      company: "",
      email: "",
      phone: "",
      lead_source: "",
      lead_status: "",
      priority: "",
      description: "",
      assigned_to: "",
    });

    setModalOpen(true);
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleAssign = (id) => {
    setSelectedLeadID(id);
    setAssignModal(true);
  };

  const handleAssignUser = async (e) => {
    e.preventDefault();

    try {
      await api.put(`/leads/assign/${selectedLeadID}`, {
        assigned_to: assignUserId,
      });

      toast.success("User assigned Successfully!");
      setAssignModal(false);
      setAssignUserId("");
      fetchLeads();
    } catch (err) {
      console.log(err);
      toast.error("Failed to assign user!");
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchUsers();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("lead:created", fetchLeads);
  useSocket("lead:updated", fetchLeads);
  useSocket("lead:deleted", fetchLeads);
  useSocket("lead:assigned", fetchLeads);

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

  return (
    <div className="w-full h-full animate-fadeIn">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Leads Management
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">
            Monitor and track potential business opportunities.
          </p>
        </div>
        <div className="flex items-center justify-between gap-7 w-full md:w-auto">
          <button
            onClick={handleAddLead}
            className="flex-1 md:flex-none px-2 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 font-bold"
          >
            <FiPlus size={18} />
            <span>Add Lead</span>
          </button>
          <div className="flex-1 md:flex-none">
            <ExportToExcel
              apiUrl="/export/leads"
              filename="Leads_Report"
              buttonText="Export"
            />
          </div>
        </div>
      </div>


      {/* SEARCH + FILTERS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        {/* SEARCH */}
        <div className="relative w-full lg:w-96">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
          <input
            type="search"
            placeholder="Search leads by name, company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>

        {/* FILTERS */}
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium"
          >
            <option value="all">All Status</option>
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="FOLLOW_UP">Follow Up</option>
            <option value="CONVERTED">Converted</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-blue-100 text-slate-600 font-medium"
          >
            <option value="all">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          {selectedIds.length > 0 && (
            <button
              onClick={deleteSelected}
              className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold border border-rose-100 hover:bg-rose-100 transition-colors flex items-center gap-2"
            >
              <FiTrash size={18} /> Delete ({selectedIds.length})
            </button>
          )}

        </div>
      </div>

      {/* ================= MOBILE VIEW (CARDS) ================= */}
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {filteredLeads.map((item, index) => (
          <div
            key={item.id}
            className={`glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp ${activeHighlight == item.id ? 'blink-effect' : ''}`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <FiBriefcase size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{item.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{item.company}</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={selectedIds.includes(item.id)}
                onChange={() => toggleSelect(item.id)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
              />
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-sm text-slate-600 flex items-center gap-2"><FiMail className="text-slate-400" /> {item.email}</p>
              <div className="text-sm text-slate-600 flex items-center gap-3">
                <FiPhone className="text-slate-400" />
                <div className="flex gap-3">
                  <a href={`tel:${item.phone}`} className="hover:text-blue-600 hover:underline transition-all">
                    {item.phone}
                  </a>
                  <a href={`sms:${item.phone}`} className="text-purple-600 font-bold hover:underline md:hidden" title="Direct SMS">
                    SMS
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${item.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' :
                item.lead_status === 'LOST' ? 'bg-rose-100 text-rose-700' :
                  'bg-blue-50 text-blue-700'
                }`}>
                {item.lead_status}
              </span>
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${item.priority === 'URGENT' ? 'bg-rose-100 text-rose-700 blink' :
                item.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                  'bg-slate-100 text-slate-600'
                }`}>
                {item.priority}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
              <div className="flex items-center gap-2">
                {item.assigned_user_name ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
                    <FiUser size={12} /> {item.assigned_user_name}
                  </span>
                ) : (
                  <button
                    onClick={() => handleAssign(item.id)}
                    className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100"
                  >
                    + Assign
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
                  onClick={() => handleViewLead(item)}
                  title="View Details"
                >
                  <FiEye size={16} />
                </button>
                <button
                  className="p-2 text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                  onClick={() => handleEdit(item)}
                >
                  <FiEdit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100"
                >
                  <FiTrash size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP VIEW (TABLE) ================= */}
      <div className="hidden lg:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-sm text-center w-12">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-slate-300"
                    onChange={toggleSelectAll}
                    checked={
                      filteredLeads.length > 0 &&
                      selectedIds.length === filteredLeads.length
                    }
                  />
                </th>
                <th className="p-4 font-semibold text-sm">Lead Profile</th>
                <th className="p-4 font-semibold text-sm">Contact Info</th>
                <th className="p-4 font-semibold text-sm text-center">Status</th>
                <th className="p-4 font-semibold text-sm text-center">Priority</th>
                <th className="p-4 font-semibold text-sm text-center">Assigned To</th>
                <th className="p-4 font-semibold text-sm text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((item, index) => (
                <tr
                  key={item.id}
                  className={`hover:bg-blue-50/40 transition-colors ${activeHighlight == item.id ? 'blink-effect' : ''}`}
                >
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-slate-300"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{item.name}</div>
                        <div className="text-xs text-slate-500 font-medium">{item.company}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm text-slate-600 flex items-center gap-2 mb-1"><FiMail className="text-slate-400 text-xs" /> {item.email}</div>
                    <div className="text-sm text-slate-600 flex items-center gap-2">
                      <FiPhone className="text-slate-400 text-xs" />
                      <a href={`tel:${item.phone}`} className="hover:text-blue-600 hover:underline transition-all">
                        {item.phone}
                      </a>
                      <a href={`sms:${item.phone}`} className="text-[10px] font-bold text-purple-600 hover:underline md:hidden">
                        SMS
                      </a>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase ${item.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' :
                      item.lead_status === 'LOST' ? 'bg-red-100 text-red-700' :
                        'bg-blue-50 text-blue-700'
                      }`}>
                      {item.lead_status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${item.priority === 'URGENT' ? 'bg-rose-100 text-rose-700 blink' :
                      item.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                      <FiTag size={10} /> {item.priority}
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    {!item.assigned_user_name ? (
                      <button
                        onClick={() => handleAssign(item.id)}
                        className="px-3 py-1.5 bg-white border border-blue-200 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-50 transition-colors shadow-sm"
                      >
                        + Assign
                      </button>
                    ) : (
                      <span className="text-sm text-slate-600 font-medium bg-slate-50 px-2 py-1 rounded border border-slate-100">{item.assigned_user_name}</span>
                    )}
                  </td>

                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        onClick={() => handleViewLead(item)}
                        title="View Lead"
                      >
                        <FiEye size={18} />
                      </button>
                      <button
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        onClick={() => handleEdit(item)}
                        title="Edit Lead"
                      >
                        <FiEdit size={18} />
                      </button>
                      <button
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        onClick={() => handleDelete(item.id)}
                        title="Delete Lead"
                      >
                        <FiTrash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr><td colSpan="8" className="p-8 text-center text-slate-400 italic">No leads found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD/EDIT LEADS MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">
                {isEdit ? "Edit Lead" : "New Lead"}
              </h2>
              <button
                className="text-slate-400 hover:text-rose-500 transition-colors"
                onClick={() => {
                  setModalOpen(false);
                  setIsEdit(false);
                  setEditLeadId(null);
                }}
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 max-h-[60vh] sm:max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Full Name <span className="text-red-500">*</span></label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe"
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${formErrors.name ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`} />
                  {formErrors.name && <span className="text-red-500 text-[10px] mt-1 block">{formErrors.name}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Company</label>
                  <input type="text" name="company" value={form.company} onChange={handleChange} placeholder="Acme Inc."
                    className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Email</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="john@example.com"
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${formErrors.email ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`} />
                  {formErrors.email && <span className="text-red-500 text-[10px] mt-1 block">{formErrors.email}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Phone <span className="text-red-500">*</span></label>
                  <input type="text" name="phone" value={form.phone} onChange={handleChange} placeholder="Enter 10 digit phone number"
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${formErrors.phone ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all`} />
                  {formErrors.phone && <span className="text-red-500 text-[10px] mt-1 block">{formErrors.phone}</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Source <span className="text-red-500">*</span></label>
                  <select name="lead_source" value={form.lead_source} onChange={handleChange}
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${formErrors.lead_source ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700`}>
                    <option value="">Select Source</option>
                    <option value="WEBSITE">Website</option>
                    <option value="SOCIAL">Social Media</option>
                    <option value="EMAIL">Email</option>
                    <option value="CALL">Call</option>
                    <option value="OTHER">Other</option>
                  </select>
                  {formErrors.lead_source && <span className="text-red-500 text-[10px] mt-1 block">{formErrors.lead_source}</span>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Status <span className="text-red-500">*</span></label>
                  <select name="lead_status" value={form.lead_status} onChange={handleChange}
                    className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${formErrors.lead_status ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700`}>
                    <option value="">Select Status</option>
                    <option>NEW</option>
                    <option>IN_PROGRESS</option>
                    <option>CONVERTED</option>
                    <option>LOST</option>
                  </select>
                  {formErrors.lead_status && <span className="text-red-500 text-[10px] mt-1 block">{formErrors.lead_status}</span>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Priority <span className="text-red-500">*</span></label>
                <select name="priority" value={form.priority} onChange={handleChange}
                  className={`w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border ${formErrors.priority ? 'border-red-500 ring-1 ring-red-100' : 'border-slate-200'} focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700`}>
                  <option value="">Select Priority</option>
                  <option>LOW</option>
                  <option>MEDIUM</option>
                  <option>HIGH</option>
                  <option>URGENT</option>
                </select>
                {formErrors.priority && <span className="text-red-500 text-[10px] mt-1 block">{formErrors.priority}</span>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Additional details..."
                  className="w-full mt-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all resize-none" />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setModalOpen(false); setIsEdit(false); setEditLeadId(null); }}
                  className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">
                  {isEdit ? "Update Lead" : "Save Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW LEAD MODAL */}
      {viewModalOpen && viewLeadData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FiBriefcase size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">{viewLeadData.name}</h2>
                  <p className="text-sm text-slate-500 font-medium">{viewLeadData.company}</p>
                </div>
              </div>
              <button
                className="text-slate-400 hover:text-rose-500 transition-colors"
                onClick={() => setViewModalOpen(false)}
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
              {/* STATUS & PRIORITY BADGES */}
              <div className="flex gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${viewLeadData.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' :
                  viewLeadData.lead_status === 'LOST' ? 'bg-rose-100 text-rose-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                  {viewLeadData.lead_status}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${viewLeadData.priority === 'URGENT' ? 'bg-rose-100 text-rose-700 blink' :
                  viewLeadData.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                  {viewLeadData.priority} Priority
                </span>
              </div>

              {/* CONTACT INFO GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                  <p className="text-slate-700 font-medium flex items-center gap-2">
                    <FiMail className="text-blue-500" /> {viewLeadData.email}
                  </p>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                  <div className="text-slate-700 font-medium flex items-center gap-3">
                    <FiPhone className="text-blue-500" />
                    <a href={`tel:${viewLeadData.phone}`} className="hover:text-blue-600 hover:underline">
                      {viewLeadData.phone}
                    </a>
                    <a href={`sms:${viewLeadData.phone}`} className="text-xs font-bold text-purple-600 hover:underline md:hidden">
                      SMS
                    </a>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lead Source</label>
                  <div className="flex items-center gap-2 text-slate-700 font-medium capitalize">
                    <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                    {viewLeadData.lead_source?.toLowerCase().replace('_', ' ')}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned To</label>
                  <p className="text-slate-700 font-medium flex items-center gap-2">
                    <FiUser className="text-blue-500" /> {viewLeadData.assigned_user_name || "Unassigned"}
                  </p>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description / Notes</label>
                <div className="bg-white border border-slate-200 rounded-xl p-4 text-slate-600 text-sm leading-relaxed min-h-[100px]">
                  {viewLeadData.description || "No description provided."}
                </div>
              </div>

              {/* FOOTER INFO */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
                <span className="flex items-center gap-1">
                  <FiCalendar size={12} /> Created: {viewLeadData.created_at ? new Date(viewLeadData.created_at).toLocaleDateString() : 'N/A'}
                </span>
                <span>ID: #{viewLeadData.id}</span>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewModalOpen(false)}
                className="px-6 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-all"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {assignModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn px-2 sm:px-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-auto">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Assign To Team</h2>
              <button onClick={() => setAssignModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleAssignUser} className="p-6">
              <div className="bg-blue-50 p-4 rounded-xl mb-4 text-center">
                <p className="text-sm text-blue-800 font-medium">Select a user to assign this lead to.</p>
              </div>
              <select
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-100 outline-none mb-6"
                value={assignUserId}
                onChange={(e) => setAssignUserId(e.target.value)}
              >
                <option value="">-- Select User --</option>
                {users
                  .filter((u) => u.role === "user")
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
              </select>

              <div className="flex justify-end gap-3">
                <button type="button" className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors"
                  onClick={() => setAssignModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all">
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
