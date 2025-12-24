import React, { useEffect, useState } from "react";
import { FiEdit, FiTrash, FiSearch, FiFilter, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [searchTerm,setSearchTerm] = useState("")
  const [modalOpen,setModalOpen] = useState(false)
  const [assignModal,setAssignModal] = useState(false)
  const [users,setUsers] = useState([])
  const [selectedLeadID,setSelectedLeadID] = useState(null)
  const [assignUserId, setAssignUserId] = useState("");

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


  const handleSave = async (e) => {
    e.preventDefault()
    try{
      await api.post('/leads',{
        name: form.name,
        company: form.company,
        email: form.email,
        phone: form.phone,
        lead_source: form.lead_source, 
        lead_status: form.lead_status,
        priority: form.priority,
        description: form.description,
      })
      toast.success("Lead Added Successfully!");
      setformData({
        name: "",
        company: "",
        email: "",
        phone: "",
        lead_source: "", 
        lead_status: "",
        priority: "",
        description: "",
      })
      setModalOpen(false)
      await fetchLeads();

    }catch(err){
      console.log(err)
    }
  }

  const handleChange = (e) => {
    setformData({...form,[e.target.name]:e.target.value})
  }

  const handleDelete = async (id) => {
    if(!window.confirm('Are you sure you want to delete?')){
      return;
    }

      try{
        await api.delete(`/leads/${id}`)
        toast.success('Lead Deleted Successfully!')
        fetchLeads();
      }catch(err){
        toast.error('Error Deleting Leads!')
        console.log(err)
      }
  }


  const fetchLeads = async () => {
    try {
      const response = await api.get("/leads");
      setLeads(response.data);
    } catch (err) {
      console.log("Error Fetching Data!", err);
    }
  };

  const filteredLeads = leads.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.company.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.id).toLowerCase().includes(searchTerm.toLowerCase()) || item.email.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.phone).toLowerCase().includes(searchTerm.toLowerCase()) || item.lead_source.toLowerCase().includes(searchTerm.toLowerCase()) || item.lead_status.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" ? true : item.lead_status === statusFilter;

    const matchesPriority = priorityFilter === "all" ? true : item.priority === priorityFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  })


  const fetchUsers = async() => {
    try{
      const response = await api.get('/users');
      setUsers(response.data)
    }catch(err){
      console.log(err)
    }
  }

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
    <div className="p-8 w-full bg-gray-50">

      {/* TITLE */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Leads</h1>
        <p className="text-gray-500 mt-1">Manage and track all leads efficiently.</p>
      </div>

      {/* SEARCH + ACTION BUTTONS */}
      <div className="flex justify-between items-center flex-wrap gap-4">

        <div className="relative w-80">
          <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
          <input
            type="search"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-2xl bg-white focus:ring-0 focus:ring-gray-400 shadow-sm 
                         transition hover:shadow-md"
          />
        </div>

       <div className="flex gap-3">
  
  {/* STATUS FILTER */}
  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="px-4 py-2 rounded-xl bg-white shadow-md hover:cursor-pointer
               focus:ring-2 focus:ring-blue-300"
  >
    <option value="all">All Status</option>
    <option value="NEW">New</option>
    <option value="IN_PROGRESS">In Progress</option>
    <option value="FOLLOW_UP">Follow Up</option>
    <option value="CONVERTED">Converted</option>
  </select>

  {/* PRIORITY FILTER */}
  <select
    value={priorityFilter}
    onChange={(e) => setPriorityFilter(e.target.value)}
    className="px-4 py-2 rounded-xl bg-white shadow-md hover:cursor-pointer
               focus:ring-2 focus:ring-blue-300"
  >
    <option value="all">All Priority</option>
    <option value="LOW">Low</option>
    <option value="MEDIUM">Medium</option>
    <option value="HIGH">High</option>
    <option value="URGENT">Urgent</option>
  </select>


          <button
            className="px-5 py-2 rounded-xl bg-blue-100 text-blue-600 shadow hover:text-white
                       hover:bg-blue-700 hover:cursor-pointer flex items-center gap-2 transition"
                       onClick={()=>setModalOpen(true)}
          >
            <FiPlus size={18} />
            <span className="hidden sm:block">Add Lead</span>
          </button>
          <button
  className="px-4 py-2 bg-red-200 text-red-700 rounded-xl hover:bg-red-800 hover:text-white 
             flex items-center gap-2 disabled:opacity-80 disabled:cursor-not-allowed"
  onClick={deleteSelected}
  disabled={selectedIds.length === 0}
>
  <FiTrash size={18} />
  Delete Selected ({selectedIds.length})
</button>



        </div>

      </div>

      {/* TABLE CARD */}
      <div className="mt-10 bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">

        <table className="w-full">
          <thead className="bg-gray-100 text-gray-700 text-sm">
            <tr className="text-center">
              <th className="p-4 font-semibold">Lead ID</th>
              <th className="p-4 font-semibold">Name</th>
              <th className="p-4 font-semibold">Company Name</th>
              <th className="p-4 font-semibold">Email</th>
              <th className="p-4 font-semibold">Phone</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Source</th>
              <th className="p-4 font-semibold">Priority</th>
              <th className="p-4 font-semibold">Assigned</th>
              <th className="p-4 text-center font-semibold">Actions</th>
              <th className="p-4 flex gap-2"><p>All </p>
  <input
  type="checkbox"
  checked={
    paginatedLeads.length > 0 &&
    paginatedLeads.every((l) => selectedIds.includes(l.id))
  }
  onChange={() => {
    if (
      paginatedLeads.every((l) => selectedIds.includes(l.id))
    ) {
      // Unselect all visible rows
      setSelectedIds((prev) =>
        prev.filter(
          (id) => !paginatedLeads.some((l) => l.id === id)
        )
      );
    } else {
      // Select all visible rows
      setSelectedIds((prev) => [
        ...new Set([
          ...prev,
          ...paginatedLeads.map((l) => l.id),
        ]),
      ]);
    }
  }}
/>

</th>

            </tr>
          </thead>

          <tbody>
            {paginatedLeads.map((item, index) => (
              <tr
                key={item.id}
                className={`transition text-sm text-center
                ${index % 2 === 0 ? "bg-white" : "bg-gray-100"} 
                hover:bg-gray-100`}
              >
                <td className="p-4">{item.id}</td>
                <td className="p-4 font-medium text-gray-800">{item.name}</td>
                <td className="p-4 font-medium text-gray-800">{item.company}</td>
                <td className="p-4">{item.email}</td>
                <td className="p-4">{item.phone}</td>
                {/* STATUS BADGE */}
                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium 
                      ${
                        item.lead_status === "CONVERTED"
                          ? "bg-green-100 text-green-700"
                          : item.lead_status === "LOST"
                          ? "bg-red-100 text-red-700"
                          : item.lead_status === "IN_PROGRESS"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                  >
                    {item.lead_status}
                  </span>
                </td>

                <td className="p-4">{item.lead_source}</td>

                

                {/* PRIORITY BADGE */}
                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.priority === "URGENT"
                        ? "bg-red-200 text-red-800 blink"
                        : item.priority === "HIGH"
                        ? "bg-red-100 text-red-700"
                        : item.priority === "MEDIUM"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {item.priority}
                  </span>
                </td>

                {/* ASSIGNED USER */}
                <td className="p-4">
                  {item.assigned_user_name ? (
                    <span className="font-medium text-gray-700">
                      {item.assigned_user_name}
                    </span>
                  ) : (
                    <button className="px-3 py-1 bg-blue-600 text-white rounded-lg shadow 
                                       hover:bg-blue-700 hover:cursor-pointer transition"
                                       onClick={() => handleAssign(item.id)}>
                      Assign
                    </button>
                  )}
                </td>

                {/* ACTION ICONS */}
                <td className="p-4">
                  <div className="flex items-center justify-center gap-3">

                    <button className="text-blue-600 hover:text-blue-800 hover:cursor-pointer transition">
                      <FiEdit size={18} />
                    </button>

                    <button className="text-red-600 hover:text-red-800 hover:cursor-pointer transition" onClick={()=>handleDelete(item.id)}>
                      <FiTrash size={18} />
                    </button>

                  </div>
                </td>
                <td className="p-4">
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
        {paginatedLeads.length > 0 && (
  <div className="flex justify-center items-center gap-4 mt-6">
    <button
      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
      disabled={currentPage === 1}
      className="px-4 py-2 border rounded-lg disabled:opacity-40 text-blue-600 mb-5 hover:cursor-pointer hover:bg-blue-600 hover:text-white"
    >
      Prev
    </button>

    <span className="text-blue-600 mb-5">
      Page {currentPage} of {totalPages}
    </span>

    <button
      onClick={() =>
        setCurrentPage((p) => Math.min(totalPages, p + 1))
      }
      disabled={currentPage === totalPages}
      className="px-4 py-2 border rounded-lg disabled:opacity-40 text-blue-600 mb-5 hover:cursor-pointer hover:bg-blue-600 hover:text-white"
    >
      Next
    </button>
  </div>
)}

      </div>

      {/* ADD LEADS MODAL */}
      {modalOpen && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

    <div className="bg-white w-[450px] rounded-2xl p-6 shadow-xl border border-gray-200 relative animate-fadeIn">

      {/* CLOSE BUTTON */}
      <button
        className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700 hover:cursor-pointer"
        onClick={() => setModalOpen(false)}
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
            <option value="SOCIAL">Social Media</option>
            <option value="EMAIL">Email</option>
            <option value="CALL">Call</option>
            <option value="OTHER">Other</option>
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
            onClick={() => setModalOpen(false)}
            className="px-4 py-2 shadow-md rounded-xl bg-red-100 text-red-700 hover:bg-red-700 hover:text-white hover:cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-700 hover:text-white hover:cursor-pointer shadow"
          >
            Save Lead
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



    </div>
  );
};

export default Leads;
