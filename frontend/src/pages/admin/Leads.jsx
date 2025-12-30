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
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* TITLE */}
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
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
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap justify-evenly gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-2 py-2 rounded-xl bg-white shadow-md"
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
          className="px-2 py-2 rounded-xl bg-white shadow-md"
        >
          <option value="all">Priority</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>

        <button
          onClick={() => setModalOpen(true)}
          className="px-3 py-1 rounded-xl bg-blue-100 text-blue-700 shadow hover:bg-blue-700 hover:text-white flex items-center gap-2"
        >
          <FiPlus size={18} />
          <span className="hidden sm:inline">Add Lead</span>
        </button>

        <button
          onClick={deleteSelected}
          disabled={selectedIds.length === 0}
          className="px-2 py-1 rounded-xl bg-red-100 text-red-700 shadow
                     hover:bg-red-700 hover:text-white disabled:opacity-50"
        >
          <FiTrash size={18} /> ({selectedIds.length})
        </button>
      </div>
    </div>

    {/* ================= MOBILE VIEW (CARDS) ================= */}
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {paginatedLeads.map((item) => (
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
              <button className="text-blue-600">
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
      ))}
    </div>

    {/* ================= DESKTOP VIEW (TABLE) ================= */}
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
            <th className="p-3">Select</th>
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
                  <FiEdit className="text-blue-600 cursor-pointer" />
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

  </div>
);

};

export default Leads;
