import React, { useEffect, useState } from "react";
import { FiEdit, FiTrash, FiSearch, FiFilter, FiPlus, FiEye } from "react-icons/fi";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import { RiAlarmLine, RiChat1Line, RiPhoneLine } from "react-icons/ri";


const MyLeads = () => {
  const [leads, setLeads] = useState([]);
  const [searchTerm,setSearchTerm] = useState("")

  const [statusFilter,setStatusFilter] = useState("all")
  const [priorityFilter,setPriorityFilter] = useState('all')
  const [viewModal,setViewModal] = useState(false);
const [statusModal,setStatusModal] =useState(false);
const [statusValue,setStatusValue] = useState("");
const [activeLeads, setActiveLeads] = useState([]);
const [followModal,setFollowModal] = useState(false);
const [selectedLead,setSelectedLead] = useState(null);
const [showCallModal,setShowCallModal] = useState(false);
const [callStatus, setCallStatus] = useState("completed");
const [callNotes, setCallNotes] = useState("");
const [selectedCallId, setSelectedCallId] = useState(null);


const sendSms = async (lead) => {
  try {
    const res = await api.post("/sms/send", {
      phone: lead.phone,
      lead_name:lead.name,
      message: `Hello ${lead.name}, thanks for showing interest in Script India. Our team will get in touch with you shortly.`
    });

    toast.success("SMS sent successfully");
    console.log("SMS RESPONSE:", res.data);

  } catch (err) {
    console.error("SMS ERROR:", err.response?.data || err.message);
    toast.error("Failed to send SMS");
  }
};

const fetchActiveReports = async () => {
  const res = await api.get("/reports/active");
  setActiveLeads(res.data);
};
  const {id} = useParams();

  const handleView = async (id) => {
  try {
    const res = await api.get(`/leads/${id}`);
    setSelectedLead(res.data);   // store lead data
    setViewModal(true);          // open modal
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
    fetchLeads();  // Refresh list
    handleView(selectedLead.id); // Refresh modal data
  } catch (err) {
    console.log(err);
    toast.error("Failed to update status");
  }
};

const handleCall = async (item) => {
  try {
    const res = await api.post("/calls/log", {
      lead_id: item.id,
      contact_name: item.name,
      phone: item.phone
    });

    setSelectedCallId(res.data.call_id);

    setShowCallModal(true);

    const phone = item.phone.startsWith("+")
      ? item.phone
      : `+${item.phone}`;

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

    setShowCallModal(false);
    setCallNotes("");
    setCallStatus("completed");
  } catch (err) {
    console.error("Failed to update call", err);
  }
};


const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

  const fetchLeads = async () => {
    try {
      const response = await api.get(`/user/leads`,{withCredentials:true});
      setLeads(response.data);
    } catch (err) {
      console.log("Error Fetching Data!", err);
    }
  };

  const filteredLeads = leads.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.company.toLowerCase().includes(searchTerm.toLowerCase()) || item.description.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.id).toLowerCase().includes(searchTerm.toLowerCase()) || item.email.toLowerCase().includes(searchTerm.toLowerCase()) || String(item.phone).toLowerCase().includes(searchTerm.toLowerCase()) || item.lead_source.toLowerCase().includes(searchTerm.toLowerCase()) || item.lead_status.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" ? true : item.lead_status === statusFilter;

    const matchesPriority = priorityFilter === "all" ? true : item.priority === priorityFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  })

const [followUpForm, setFollowUpForm] = useState({
  followup_type: "",
  followup_date: "",
  next_followup_date: "",
  notes: "",
  lead_status: "",
  description: "",
});

const handleFollowUpChange = (e) => {
  const { name, value } = e.target;
  setFollowUpForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const openFollowModal = (lead) => {
  setSelectedLead(lead);

  setFollowUpForm({
    followup_type: "",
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
      lead_name:selectedLead.name,
      company:selectedLead.company,
      followup_type: followUpForm.followup_type,
      assigned_to:selectedLead.assigned_to,
      followup_date: followUpForm.followup_date,
      next_followup_date: followUpForm.next_followup_date,
      notes: followUpForm.notes,
      lead_status: followUpForm.lead_status,
    });

    toast.success("Follow up saved");

    setFollowModal(false);
    fetchLeads(); 

  } catch (err) {
    console.log(err);
    toast.error("Failed to save follow up");
  }
};

  useEffect(() => {
    fetchLeads();
    fetchActiveReports();
  }, [id]);


  return (
<div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 pb-24">

      {/* TITLE */}
      <div className="mb-8">
<h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
  Leads
</h1>
        <p className="text-gray-500 mt-1">Manage and track all leads efficiently.</p>
      </div>

      {/* SEARCH + ACTION BUTTONS */}
      <div className="flex justify-between items-center flex-wrap gap-4">

<div className="relative w-full sm:w-80">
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

        </div>

      </div>

{/* MOBILE CARD VIEW */}
<div className="md:hidden space-y-4 pb-24">
{filteredLeads.map((item) => (
  <div
    key={item.id}
className="bg-white rounded-2xl md:hidden shadow-sm border border-gray-100 p-4 mt-4"
  >
    {/* Header */}
<div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <p className="font-semibold text-gray-800 text-base">
          {item.name}
        </p>
        <p className="text-xs text-gray-400">
          Lead ID: {item.id}
        </p>
      </div>

      <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-600">
        {item.lead_status}
      </span>
    </div>

    

    {/* Divider */}
    <div className="border-t border-gray-100 my-3" />

    {/* Meta Info */}
    <div className="flex justify-between gap-3 text-sm">
      <div>
        <p className="text-xs text-gray-400">Company</p>
        <p className="text-gray-700 font-medium">
          {item.company || "-"}
        </p>
      </div>

      <div>
        <p className="text-xs text-gray-400">Priority</p>
        <p
          className={`font-medium ${
            item.priority === "High"
              ? "text-red-500"
              : item.priority === "Medium"
              ? "text-yellow-500"
              : "text-green-500"
            }`}
        >
          {item.priority}
        </p>
      </div>

      

      
    </div>
    {/* Contact Info */}
    <div className="space-y-1 text-sm text-gray-600">
      <p>📧 {item.email}</p>
      <p>📞 {item.phone}</p>
    </div>
<div className="flex justify-between mt-4">

<div>
        <p className="text-xs text-gray-400">Source</p>
        <p className="text-gray-700 font-medium">
          {item.lead_source}
        </p>
      </div>

            </div>

<div className="flex justify-between">

    {/* Description */}
    {item.description && (
      <p className="text-sm text-gray-500 mt-3 line-clamp-2">
        {item.description}
      </p>
    )}

    <div className="">
      <div className="flex mt-2 sm:flex-row gap-2 justify-center">
                <div className="relative group">

                <button
                  className="px-3 py-2 rounded-full bg-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                  onClick={() => openFollowModal(item)}
                  >
                <RiAlarmLine size={19}></RiAlarmLine>
<span className="
  hidden group-hover:block
  absolute bottom-full mt-2 mb-1
  left-1/2 -translate-x-1/2
  bg-white text-gray-600 text-xs
  px-2 py-1 rounded-md shadow-md
  whitespace-nowrap z-10
">
  Send Follow Up
</span>
                </button>
                  </div>
                  <div className="relative group">

                <button
                  className="px-3 py-2 rounded-4xl bg-green-100 text-green-700 hover:bg-green-600 hover:text-white hover:cursor-pointer"
                  onClick={() => handleCall(item)}
                  >
                  <RiPhoneLine size={19}></RiPhoneLine>
<span className="
  hidden group-hover:block
  absolute bottom-full mt-2 mb-1
  left-1/2 -translate-x-1/2
  bg-white text-gray-600 text-xs
  px-2 py-1 rounded-md shadow-md
  whitespace-nowrap z-10
">
  Call Now
</span>
                </button>
                {/* <a href="tel:9913098634" className="p-2 rounded-lg bg-purple-100 text-purple-600 ">Call</a> */}
                  </div>
                  <div className="relative group">
                <button
                  className="px-3 py-2 rounded-4xl bg-purple-100 text-purple-700 hover:bg-purple-600 hover:text-white hover:cursor-pointer"
                  onClick={() => sendSms(item)}
                  >
                  <RiChat1Line size={19}></RiChat1Line>
<span className="
  hidden group-hover:block
  absolute bottom-full mt-2 mb-1
  left-1/2 -translate-x-1/2
  bg-white text-gray-600 text-xs
  px-2 py-1 rounded-md shadow-md
  whitespace-nowrap z-10
">
  Sent SMS
</span>
                </button>
                  </div>
              </div>

      </div>
    </div>
  </div>
))}
</div>

      {/* TABLE CARD DESKTOP VIEW */}
<div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-200 hidden md:block">

  {/* 👉 Enables horizontal scroll only when needed */}
  <div className="w-full overflow-x-auto rounded-2xl ">
    <table className="min-w-[1100px] w-full border-collapse">

      {/* TABLE HEAD */}
      <thead className="bg-gray-100 text-gray-700 text-sm">
        <tr className="text-center whitespace-nowrap">
          <th className="p-3 font-semibold">Lead ID</th>
          <th className="p-3 font-semibold">Name</th>
          <th className="p-3 font-semibold hidden md:table-cell">Company</th>
          <th className="p-3 font-semibold hidden lg:table-cell">Description</th>
          <th className="p-3 font-semibold hidden lg:table-cell">Email</th>
          <th className="p-3 font-semibold">Phone</th>
          <th className="p-3 font-semibold">Status</th>
          <th className="p-3 font-semibold hidden md:table-cell">Source</th>
          <th className="p-3 font-semibold">Priority</th>
          <th className="p-3 font-semibold">Actions</th>
          <th className="p-3 font-semibold">View</th>
        </tr>
      </thead>

      {/* TABLE BODY */}
      <tbody >
        {filteredLeads.map((item, index) => (
          <tr
            key={item.id}
            className={`text-xs text-center transition
              ${activeLeads.includes(item.id)
                ? "bg-blue-100 animate-pulse"
                : index % 2 === 0
                ? "bg-white"
                : "bg-gray-100"}
              hover:bg-gray-100`}
          >
            <td className="p-3">{item.id}</td>

            <td className="p-3 font-medium">{item.name}</td>

            <td className="p-3 font-medium hidden md:table-cell">
              {item.company}
            </td>

            <td className="p-3 max-w-[220px] truncate hidden lg:table-cell">
              {item.description}
            </td>

            <td className="p-3 hidden lg:table-cell">
              {item.email}
            </td>

            <td className="p-3">{item.phone}</td>

            {/* STATUS */}
            <td className="p-3">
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

            <td className="p-3 hidden md:table-cell">
              {item.lead_source}
            </td>

            {/* PRIORITY */}
            <td className="p-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium
                  ${
                    item.priority === "URGENT"
                      ? "bg-red-200 text-red-800"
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

            {/* ACTIONS */}
            <td className="p-3">
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <div className="relative group">

                <button
                  className="px-3 py-2 rounded-full bg-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                  onClick={() => openFollowModal(item)}
                  >
                <RiAlarmLine size={19}></RiAlarmLine>
<span className="
  hidden group-hover:block
  absolute bottom-full mt-2 mb-1
  left-1/2 -translate-x-1/2
  bg-white text-gray-600 text-xs
  px-2 py-1 rounded-md shadow-md
  whitespace-nowrap z-10
">
  Send Follow Up
</span>
                </button>
                  </div>
                  <div className="relative group">

                <button
                  className="px-3 py-2 rounded-4xl bg-green-100 text-green-700 hover:bg-green-600 hover:text-white hover:cursor-pointer"
                  onClick={() => handleCall(item)}
                  >
                  <RiPhoneLine size={19}></RiPhoneLine>
<span className="
  hidden group-hover:block
  absolute bottom-full mt-2 mb-1
  left-1/2 -translate-x-1/2
  bg-white text-gray-600 text-xs
  px-2 py-1 rounded-md shadow-md
  whitespace-nowrap z-10
">
  Call Now
</span>
                </button>
                {/* <a href="tel:9913098634" className="p-2 rounded-lg bg-purple-100 text-purple-600 ">Call</a> */}
                  </div>
                  <div className="relative group">
                <button
                  className="px-3 py-2 rounded-4xl bg-purple-100 text-purple-700 hover:bg-purple-600 hover:text-white hover:cursor-pointer"
                  onClick={() => sendSms(item)}
                  >
                  <RiChat1Line size={19}></RiChat1Line>
<span className="
  hidden group-hover:block
  absolute bottom-full mt-2 mb-1
  left-1/2 -translate-x-1/2
  bg-white text-gray-600 text-xs
  px-2 py-1 rounded-md shadow-md
  whitespace-nowrap z-10
">
  Sent SMS
</span>
                </button>
                  </div>
              </div>
            </td>

            {/* VIEW */}
            <td className="p-3">
              <button onClick={() => handleView(item.id)}>
                <FiEye size={20} className="text-blue-600" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>


{viewModal && selectedLead && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

<div className="bg-white w-full max-w-4xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

      {/* Close Button */}
      <button
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl"
        onClick={() => setViewModal(false)}
      >
        ✖
      </button>

      {/* TOP ROW — ID, NAME, PHONE in box style */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Lead ID</p>
          <p className="text-lg font-semibold">{selectedLead.id}</p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Full Name</p>
          <p className="text-lg font-semibold">{selectedLead.name}</p>
        </div>

       <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Company Name</p>
          <p className="text-lg font-semibold">{selectedLead.company}</p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Phone</p>
          <p className="text-lg font-semibold">{selectedLead.phone}</p>
        </div>

      </div>

      {/* DETAILS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Email</p>
          <p className="text-base font-semibold break-words">{selectedLead.email}</p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Lead Source</p>
          <p className="text-base font-semibold">{selectedLead.lead_source}</p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Status</p>
          <span
            className={`text-sm font-semibold px-2 py-1 inline-block rounded-full mt-1
              ${
                selectedLead.lead_status === "CONVERTED"
                  ? "bg-green-100 text-green-700"
                  : selectedLead.lead_status === "IN_PROGRESS"
                  ? "bg-yellow-100 text-yellow-700"
                  : selectedLead.lead_status === "LOST"
                  ? "bg-red-100 text-red-700"
                  : "bg-blue-100 text-blue-700"
              }`}
          >
            {selectedLead.lead_status}
          </span>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Priority</p>
          <span
            className={`text-sm font-semibold px-2 py-1 inline-block rounded-full mt-1
              ${
                selectedLead.priority === "URGENT"
                  ? "bg-red-200 text-red-800"
                  : selectedLead.priority === "HIGH"
                  ? "bg-red-100 text-red-700"
                  : selectedLead.priority === "MEDIUM"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-gray-200 text-gray-700"
              }`}
          >
            {selectedLead.priority}
          </span>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Created</p>
          <p className="text-base font-semibold">
            {formatDate(selectedLead.created_at)}
          </p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Updated</p>
          <p className="text-base font-semibold">
            {formatDate(selectedLead.updated_at)}
          </p>
        </div>

      </div>

      {/* DESCRIPTION BOX – Larger */}
      <div className="mt-6 p-5 bg-gray-50 shadow-md rounded-xl min-h-[170px]">
        <h3 className="text-lg font-bold mb-2">Description</h3>
        <p className="text-gray-700 text-sm leading-relaxed">
          {selectedLead.description}
        </p>
      </div>

      {/* BUTTONS */}
      <div className="flex justify-center gap-4 mt-6">

  {/* LOST STATUS → Show only LOST button */}
  {selectedLead.lead_status === "LOST" && (
    <button
      className="px-20 py-2 rounded-lg tracking-widest bg-red-100 text-red-700 shadow-md text-2xl blink cursor-default"
    >
      LOST
    </button>
  )}

  {/* CONVERTED STATUS → Show only CONVERTED button */}
  {selectedLead.lead_status === "CONVERTED" && (
    <button
      className="px-5 py-2 rounded-lg tracking-widest blink text-2xl bg-green-100 text-green-700 shadow-md cursor-default"
    >
      CONVERTED
    </button>
  )}

  {/* ANY OTHER STATUS → Show Start, Pause, Close buttons */}
  {selectedLead.lead_status !== "LOST" &&
    selectedLead.lead_status !== "CONVERTED" && (
     <button
      className="px-5 py-2 rounded-lg tracking-widest blink text-2xl bg-blue-100 text-blue-700 shadow-md cursor-default"
    >
      {selectedLead.lead_status}
    </button>
    )}
</div>


    </div>
  </div>
)}
{statusModal && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

<div className="bg-white w-full max-w-4xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

      {/* Close Button */}
      <button
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
        onClick={() => setStatusModal(false)}
      >
        ✖
      </button>

      <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
        Update Lead Status
      </h2>

      {/* Dropdown */}
      <select
        className="w-full border rounded-lg p-2 shadow-sm text-gray-700"
        value={statusValue}
        onChange={(e) => setStatusValue(e.target.value)}
      >
        <option value="">Select Status</option>
        <option value="NEW">NEW</option>
        <option value="IN_PROGRESS">IN PROGRESS</option>
        <option value="FOLLOW_UP">FOLLOW UP</option>
        <option value="CONVERTED">CONVERTED</option>
        <option value="LOST">LOST</option>
      </select>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mt-5">
        <button
          className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          onClick={() => setStatusModal(false)}
        >
          Cancel
        </button>

        <button
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          onClick={updateLeadStatus}
        >
          Update
        </button>
      </div>

    </div>

  </div>
)}
{followModal && selectedLead && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

<div className="bg-white w-full max-w-4xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

      {/* CLOSE BUTTON */}
      <button
        className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700"
        onClick={() => setFollowModal(false)}
      >
        ✖
      </button>

      {/* TITLE */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Add Follow Up
      </h2>

      {/* FORM */}
      <form className="space-y-4" onSubmit={handleSaveFollowUp}>

        {/* FOLLOW UP TYPE */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Follow Up Type
          </label>
          <select
            name="followup_type"
            value={followUpForm.followup_type}
            onChange={handleFollowUpChange}
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md bg-white
                       focus:ring-2 focus:ring-blue-300"
            required
          >
            <option value="">Select Type</option>
            <option value="CALL">Call</option>
            <option value="MEETING">Meeting</option>
            <option value="EMAIL">Email</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="DEMO">Demo</option>
          </select>
        </div>

        {/* FOLLOW UP DATE */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Follow Up Date
          </label>
          <input
            type="date"
            name="followup_date"
            value={followUpForm.followup_date}
            onChange={handleFollowUpChange}
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md
                       focus:ring-2 focus:ring-blue-300"
            required
          />
        </div>

        {/* NEXT FOLLOW UP DATE */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Next Follow Up Date
          </label>
          <input
            type="date"
            name="next_followup_date"
            value={followUpForm.next_followup_date}
            onChange={handleFollowUpChange}
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md
                       focus:ring-2 focus:ring-blue-300"
          />
        </div>

        {/* NOTES */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Remarks / Notes
          </label>
          <textarea
            rows="3"
            name="notes"
            value={followUpForm.notes}
            onChange={handleFollowUpChange}
            placeholder="Enter discussion details..."
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md resize-none
                       focus:ring-2 focus:ring-blue-300"
            required
          />
        </div>

        {/* LEAD STATUS AFTER FOLLOW UP */}
        <label className="text-sm font-medium text-gray-700">
            Lead Status
          </label>
        <select
  name="lead_status"
  value={followUpForm.lead_status}
  onChange={handleFollowUpChange}
  className="w-full mt-1 px-4 py-2 rounded-xl shadow-md bg-white
             focus:ring-2 focus:ring-blue-300"
>
  <option value="">Select Status</option>
  <option value="IN_PROGRESS">In Progress</option>
  <option value="FOLLOW_UP">Follow Up</option>
  <option value="CONVERTED">Converted</option>
  <option value="LOST">Lost</option>
</select>

        {/* BUTTONS */}
        <div className="flex justify-center gap-3 pt-3">

          <button
            type="button"
            onClick={() => setFollowModal(false)}
            className="px-4 py-2 rounded-xl shadow-md
                       bg-red-100 text-red-700
                       hover:bg-red-700 hover:text-white"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl shadow-md
                       bg-blue-100 text-blue-700
                       hover:bg-blue-700 hover:text-white"
          >
            Save Follow Up
          </button>

        </div>

      </form>
    </div>
  </div>
)}

{showCallModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
<div className="bg-white w-full max-w-4xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Update Call Outcome</h2>
        <button onClick={() => setShowCallModal(false)}>✕</button>
      </div>

      {/* Status */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Call Status</label>
        <select
          value={callStatus}
          onChange={(e) => setCallStatus(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm"
        >
          <option value="completed">Completed</option>
          <option value="no_answer">No Answer</option>
          <option value="busy">Busy</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Notes */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Notes</label>
        <textarea
          rows="3"
          value={callNotes}
          onChange={(e) => setCallNotes(e.target.value)}
          placeholder="Add call notes..."
          className="w-full border rounded px-3 py-2 text-sm resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => setShowCallModal(false)}
          className="px-4 py-2 text-sm border rounded"
        >
          Cancel
        </button>

        <button
          onClick={handleUpdateCall}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded"
        >
          Save
        </button>
      </div>

    </div>
  </div>
)}




    </div>
  );
};

export default MyLeads;
