import React, { useEffect, useState, useCallback } from "react";
import { FiEdit, FiTrash, FiSearch, FiFilter, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import { TableSkeleton, CardSkeleton, InlineLoader } from "../../components/common/Skeleton";
import ErrorState from "../../components/common/ErrorState";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useDebounce } from "../../utils/useApi";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedLeadID, setSelectedLeadID] = useState(null);
  const [assignUserId, setAssignUserId] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [editLeadId, setEditLeadId] = useState(null);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    onConfirm: null,
    title: "",
    message: "",
    itemId: null
  });

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 300);


  const [form,setformData] = useState({
    name:"",
    company:"",
    email:"",
    phone:"",
    lead_source:"",
    lead_status:"",
    priority:"",
    description:"",
  })

  const handleEdit = (lead) => {
  setIsEdit(true);
  setEditLeadId(lead.id);

  setformData({
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    lead_source: lead.lead_source,
    lead_status: lead.lead_status,
    priority: lead.priority,
    description: lead.description || "",
  });

  setModalOpen(true);
};


  const [statusFilter,setStatusFilter] = useState("all")
  const [priorityFilter,setPriorityFilter] = useState('all')
  

  //SELECTED DELETE
  const [selectedIds, setSelectedIds] = useState([]);

const toggleSelect = (id) => {
  setSelectedIds((prev) =>
    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
  );
};


const toggleSelectAll = () => {
  if (selectedIds.length === filteredLeads.length) {
    setSelectedIds([]);
  } else {
    setSelectedIds(filteredLeads.map((l) => l.id));
  }
};


const deleteSelected = () => {
  if (selectedIds.length === 0) return;
  
  setConfirmModal({
    isOpen: true,
    onConfirm: async () => {
      try {
        setSubmitting(true);
        await api.post("/leads/delete_many", {
          ids: selectedIds,
        });
        toast.success("Selected leads deleted!");
        fetchLeads();
        setSelectedIds([]);
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || "Failed to delete leads");
      } finally {
        setSubmitting(false);
      }
    },
    title: "Delete Selected Leads",
    message: `Are you sure you want to delete ${selectedIds.length} lead(s)? This action cannot be undone.`,
    itemId: null
  });
};


  const handleSave = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/leads/${editLeadId}`, form);
        toast.success("Lead Updated Successfully!");
      } else {
        await api.post("/leads", form);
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
      });

      setIsEdit(false);
      setEditLeadId(null);
      setModalOpen(false);
      fetchLeads();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong!");
    } finally {
      setSubmitting(false);
    }
  };


  const handleChange = (e) => {
    setformData({...form,[e.target.name]:e.target.value})
  }

  const handleDelete = (id) => {
    setConfirmModal({
      isOpen: true,
      onConfirm: async () => {
        try {
          setSubmitting(true);
          await api.delete(`/leads/${id}`);
          toast.success('Lead Deleted Successfully!');
          fetchLeads();
        } catch (err) {
          console.error(err);
          toast.error(err.response?.data?.message || 'Error Deleting Lead!');
        } finally {
          setSubmitting(false);
        }
      },
      title: "Delete Lead",
      message: "Are you sure you want to delete this lead? This action cannot be undone.",
      itemId: id
    });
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
  });

  setModalOpen(true);
};



  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/leads");
      setLeads(response.data || []);
    } catch (err) {
      console.error("Error Fetching Data!", err);
      setError(err.response?.data?.message || "Failed to load leads. Please try again.");
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredLeads = leads.filter((item) => {
    const searchLower = debouncedSearchTerm.toLowerCase();
    const matchesSearch = !debouncedSearchTerm || 
      item.name?.toLowerCase().includes(searchLower) || 
      item.company?.toLowerCase().includes(searchLower) || 
      String(item.id).toLowerCase().includes(searchLower) || 
      item.email?.toLowerCase().includes(searchLower) || 
      String(item.phone).toLowerCase().includes(searchLower) || 
      item.lead_source?.toLowerCase().includes(searchLower) || 
      item.lead_status?.toLowerCase().includes(searchLower);

    const matchesStatus = statusFilter === "all" ? true : item.lead_status === statusFilter;

    const matchesPriority = priorityFilter === "all" ? true : item.priority === priorityFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  })


  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load users");
    }
  }, []);

  const handleAssign = (id) => {
    setSelectedLeadID(id);
    setAssignModal(true)
  }

  const handleAssignUser = async(e) =>{
    e.preventDefault();

    try{
      await api.put(`/leads/assign/${selectedLeadID}`,{
        assigned_to: assignUserId,
      });

      toast.success("User assigned Successfully!");
      setAssignModal(false);
      setAssignUserId("");
      fetchLeads();
    } catch (err){
      console.log(err);
      toast.error('Failed to assign user!')
    }

  }

  useEffect(() => {
    fetchLeads();
    fetchUsers();
  }, []);
   
  const items_per_page = 8;
const [currentPage, setCurrentPage] = useState(1);

const totalPages = Math.max(
  1,
  Math.ceil(filteredLeads.length / items_per_page)
);

useEffect(() => {
  if (filteredLeads.length === 0) {
    setCurrentPage(1);
  } else if (currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [filteredLeads.length, totalPages]);

const startIndex = (currentPage - 1) * items_per_page;
const endIndex = startIndex + items_per_page;
const paginatedLeads = filteredLeads.slice(startIndex, endIndex);



  return (
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* TITLE */}
    <div className="mb-6">
      <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-900">
        Leads
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Manage and track all leads efficiently.
      </p>
    </div>

    {/* SEARCH + FILTERS */}
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

      {/* SEARCH */}
      <div className="relative w-full sm:max-w-md">
        <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
        <input
          type="search"
          placeholder="Search leads..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-300 border border-gray-200"
          aria-label="Search leads"
        />
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap justify-evenly gap-2 text-sm">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-1 py-2 rounded-xl bg-white shadow-md"
        >
          <option value="all">Status</option>
          <option value="NEW">New</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="FOLLOW_UP">Follow Up</option>
          <option value="CONVERTED">Converted</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-1 py-2 rounded-xl bg-white shadow-md"
        >
          <option value="all">Priority</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>

        <button
          onClick={handleAddLead}
          className="px-2 py-2 rounded-xl bg-blue-100 text-blue-700 shadow hover:bg-blue-700 hover:text-white flex items-center gap-2"
        >
          <FiPlus size={18} />
          <span className="hidden sm:inline">Add Lead</span>
        </button>

        <button
          onClick={deleteSelected}
          disabled={selectedIds.length === 0}
          className="px-2 py-2 rounded-xl bg-red-100 text-red-700 shadow
                     hover:bg-red-700 hover:text-white disabled:opacity-50"
        >
          <FiTrash size={18} />
           {/* ({selectedIds.length}) */}
        </button>
      </div>
    </div>

    {/* Loading State */}
    {loading && (
      <>
        <CardSkeleton count={3} />
        <TableSkeleton rows={8} cols={11} />
      </>
    )}

    {/* Error State */}
    {!loading && error && (
      <ErrorState
        title="Failed to Load Leads"
        message={error}
        onRetry={fetchLeads}
        showHomeButton={false}
      />
    )}

    {/* Content */}
    {!loading && !error && (
      <>
    {/* ================= MOBILE VIEW (CARDS) ================= */}
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {paginatedLeads.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-200">
          <p className="text-gray-500 text-lg">No leads found</p>
          {searchTerm && (
            <p className="text-sm text-gray-400 mt-2">Try adjusting your search or filters</p>
          )}
        </div>
      ) : (
        paginatedLeads.map((item) => (
        <div
          key={item.id}
          className="bg-white p-4 rounded-xl shadow border border-gray-200"
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-semibold text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500">{item.company}</p>
            </div>
            <input
              type="checkbox"
              checked={selectedIds.includes(item.id)}
              onChange={() => toggleSelect(item.id)}
            />
          </div>

          <p className="text-sm text-gray-600 mb-2">{item.email}</p>

          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
              {item.lead_status}
            </span>
            <span className="px-2 py-1 text-xs rounded-full bg-gray-200">
              {item.priority}
            </span>
          </div>

          <div className="flex justify-between items-center">
            {item.assigned_user_name ? (
              <span className="text-sm font-medium bg-blue-100 px-2 py-1 rounded-lg text-blue-700">
                {item.assigned_user_name}
              </span>
            ) : (
              <button
                onClick={() => handleAssign(item.id)}
                className="text-sm px-3 py-1 bg-blue-600 text-white rounded-lg"
              >
                Assign
              </button>
            )}

            <div className="flex gap-3">
              <button
  className="text-blue-600"
  onClick={() => handleEdit(item)}
>
  <FiEdit size={18} />
</button>

              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-600"
              >
                <FiTrash size={18} />
              </button>
            </div>
          </div>
        </div>
      ))
      )}
    </div>

    {/* ================= DESKTOP VIEW (TABLE) ================= */}
    {paginatedLeads.length === 0 ? (
      <div className="hidden md:block text-center py-12 bg-white rounded-xl shadow border border-gray-200">
        <p className="text-gray-500 text-lg">No leads found</p>
        {searchTerm && (
          <p className="text-sm text-gray-400 mt-2">Try adjusting your search or filters</p>
        )}
      </div>
    ) : (
    <div className="hidden md:block bg-white rounded-2xl shadow-xl border border-gray-200 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-gray-700">
          <tr className="text-center">
            <th className="p-3">ID</th>
            <th className="p-3">Name</th>
            <th className="p-3">Company</th>
            <th className="p-3">Email</th>
            <th className="p-3">Phone</th>
            <th className="p-3">Status</th>
            <th className="p-3">Source</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Assigned</th>
            <th className="p-3">Actions</th>
            <th className="p-3 text-center">
  <input
    type="checkbox"
    onChange={toggleSelectAll}
    checked={
      filteredLeads.length > 0 &&
      selectedIds.length === filteredLeads.length
    }
  />
</th>

          </tr>
        </thead>

        <tbody>
          {paginatedLeads.map((item, index) => (
            <tr
              key={item.id}
              className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-gray-100`}
            >
              <td className="p-3 text-center">{item.id}</td>
              <td className="p-3 font-medium">{item.name}</td>
              <td className="p-3">{item.company}</td>
              <td className="p-3">{item.email}</td>
              <td className="p-3">{item.phone}</td>
              <td className="p-3 text-center">{item.lead_status}</td>
              <td className="p-3 text-center">{item.lead_source}</td>
              <td className="p-3 text-center">{item.priority}</td>

              <td className="p-3 text-center">
                {item.assigned_user_name || (
                  <button
                    onClick={() => handleAssign(item.id)}
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg"
                  >
                    Assign
                  </button>
                )}
              </td>

              <td className="p-3 text-center">
                <div className="flex justify-center gap-3">
                  <FiEdit
  className="text-blue-600 cursor-pointer"
  onClick={() => handleEdit(item)}
/>

                  <FiTrash
                    className="text-red-600 cursor-pointer"
                    onClick={() => handleDelete(item.id)}
                  />
                </div>
              </td>

              <td className="p-3 text-center">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleSelect(item.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    )}
      </>
    )}

{/* ADD LEADS MODAL */}
      {modalOpen && (
  <div className="fixed text-xs inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

    <div className="bg-white w-[450px] rounded-2xl p-6 shadow-xl border border-gray-200 relative animate-fadeIn">

      {/* CLOSE BUTTON */}
      <button
        className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700 hover:cursor-pointer"
        onClick={() => {
  setModalOpen(false);
  setIsEdit(false);
  setEditLeadId(null);
}}

      >
        ✖
      </button>

      {/* MODAL TITLE */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Add New Lead
      </h2>

      {/* FORM */}
      <form onSubmit={handleSave} className="space-y-4">

        {/* NAME */}
        <div>
          <label className="text-sm font-medium text-gray-700">Full Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter name"
            className="w-full px-4 py-2 rounded-xl shadow-sm 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email"
            className="w-full px-4 py-2 rounded-xl shadow-sm 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          />
        </div>

        {/* COMPANY */}
        <div>
          <label className="text-sm font-medium text-gray-700">Company Name</label>
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="Enter company name"
            className="w-full px-4 py-2 rounded-xl shadow-sm 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          />
        </div>

        {/* PHONE */}
        <div>
          <label className="text-sm font-medium text-gray-700">Phone</label>
          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            className="w-full px-4 py-2 rounded-xl shadow-sm 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          />
        </div>

        {/* SOURCE */}
        <div>
          <label className="text-sm font-medium text-gray-700">Lead Source</label>
          <select
            name="lead_source"
            value={form.lead_source}
            onChange={handleChange}
            className="w-full px-4 py-2 text-gray-700 rounded-xl shadow-sm bg-white 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          >
            <option value="">Select Source</option>
            <option value="WEBSITE">Website</option>
            <option value="SOCIAL_MEDIA">Social_Media</option>
            <option value="REFERRAL">Referral</option>
            <option value="CALL">Call</option>
            <option value="WHATSAPP">Whatsapp</option>
          </select>
        </div>

        {/* STATUS */}
        <div>
          <label className="text-sm font-medium text-gray-700">Status</label>
          <select
            name="lead_status"
            value={form.lead_status}
            onChange={handleChange}
            className="w-full px-4 py-2 text-gray-700 rounded-xl shadow-sm bg-white 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          >
            <option value="">Select Status</option>
            <option>NEW</option>
            <option>IN_PROGRESS</option>
            <option>CONVERTED</option>
            <option>LOST</option>
          </select>
        </div>

        {/* PRIORITY */}
        <div>
          <label className="text-sm font-medium text-gray-700">Priority</label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full px-4 py-2 text-gray-700 rounded-xl shadow-sm bg-white 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
          >
            <option value="">Select Priority</option>
            <option>LOW</option>
            <option>MEDIUM</option>
            <option>HIGH</option>
            <option>URGENT</option>
          </select>
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Enter lead details..."
            className="w-full px-4 py-2 text-gray-700 rounded-xl shadow-sm 
                       focus:ring-2 focus:ring-blue-300 focus:border-blue-600 resize-none"
          />
        </div>

        {/* BUTTONS */}
        <div className="flex justify-center gap-3 mt-4">
          <button
            type="button"
            onClick={() => {
  setModalOpen(false);
  setIsEdit(false);
  setEditLeadId(null);
}}

            className="px-4 py-2 shadow-md rounded-xl bg-red-100 text-red-700 hover:bg-red-700 hover:text-white hover:cursor-pointer"
          >
            Cancel
          </button>

          <button type="submit" className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl">
  {isEdit ? "Update Lead" : "Save Lead"}
</button>

        </div>

      </form>
    </div>
  </div>
)}

{assignModal && (
  <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50">

    <div className="bg-white p-6 rounded-xl w-[400px] shadow-lg relative">

      {/* Close Button */}
      <button
        className="absolute top-2 right-2 text-gray-700"
        onClick={() => setAssignModal(false)}
      >
        ✖
      </button>

      <h2 className="text-xl text-center font-semibold mb-4">Assign User to Lead</h2>

      <form onSubmit={handleAssignUser}>
        
        <select
          className="shadow-md rounded-lg p-2 w-full mt-1 mb-4"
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

        <div className="flex justify-center gap-3">
          <button
            type="button"
            className="text-red-700 bg-red-100 px-3 py-2 rounded-lg hover:bg-red-700 hover:cursor-pointer hover:text-white"
            onClick={() => setAssignModal(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-700 hover:cursor-pointer hover:text-white"
          >
            Assign
          </button>
        </div>
      </form>
    </div>
  </div>
)}

{/* Confirm Modal */}
<ConfirmModal
  isOpen={confirmModal.isOpen}
  onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
  onConfirm={confirmModal.onConfirm || (() => {})}
  title={confirmModal.title}
  message={confirmModal.message}
  variant="danger"
/>

  </div>
);

};

export default Leads;
