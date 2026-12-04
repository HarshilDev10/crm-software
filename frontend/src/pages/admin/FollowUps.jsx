<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCalendar, FiSearch, FiSend } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const FollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchFollowups = useCallback(async () => {
    try {
      const response = await api.get("/admin/followups");
      setFollowUps(response.data || []);
    } catch {
      toast.error("Failed to load follow-ups");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFollowups();
  }, [fetchFollowups]);

  useSocket("followup:created", fetchFollowups);
  useSocket("lead:updated", fetchFollowups);

  const handleRequestFollowup = async (followupId, assignedTo) => {
    if (!assignedTo) {
      toast.error("No employee assigned to this follow-up");
      return;
    }
    try {
      await api.post("/admin/followups/request", {
        followup_id: followupId,
        assigned_to: assignedTo,
      });
      toast.success("Follow-up reminder sent!");
    } catch {
=======
import React, { useEffect, useState } from 'react'
import api from '../../utils/RoutingApi';
import useSocket from '../../hooks/useSocket';
import toast from 'react-hot-toast';
import { FiCalendar, FiSearch } from 'react-icons/fi';

const FollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")

  const filteredFollowUps = followUps.filter((item) => {
    const matchesSearch =
      (item.lead_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.followup_type || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.assigned_user_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.followup_date || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.next_followup_date || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.notes || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.lead_status || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.lead_id || "").includes(searchTerm) ||
      String(item.id || "").includes(searchTerm);
    const matchesStatus = statusFilter === "all" ? true : item.lead_status === statusFilter;
    const matchesType = typeFilter === "all" ? true : item.followup_type === typeFilter;


    return matchesSearch && matchesStatus && matchesType;
  })


  const fetchFollowups = async () => {
    try {
      const response = await api.get('/admin/followups')
      setFollowUps(response.data)
    } catch (err) {
      console.log(err, "Error Loading Followup Data!")
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleMessage = async (followupId, assignedTo) => {
    try {
      await api.post("/admin/followups/request", {
        followup_id: followupId,
        assigned_to: assignedTo
      });

      toast.success("Follow-up request sent!");
    } catch (err) {
      console.error(
        "Request followup error:",
        err.response?.data || err.message
      );
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      toast.error("Failed to send follow-up request");
    }
  };

<<<<<<< HEAD
  const filteredFollowUps = followUps.filter((item) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (item.lead_name || "").toLowerCase().includes(query) ||
      (item.company || "").toLowerCase().includes(query) ||
      (item.assigned_user_name || "").toLowerCase().includes(query) ||
      (item.notes || "").toLowerCase().includes(query);

    const matchesStatus = statusFilter === "all" || item.lead_status === statusFilter;
    const matchesType = typeFilter === "all" || item.followup_type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return <LoadingSpinner label="Loading follow-ups..." />;
  }

  return (
    <div>
      <PageHeader
        title="Follow-Ups"
        subtitle="Track lead interactions and remind employees about upcoming follow-ups."
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-3 justify-between">
        <div className="relative w-full lg:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search lead, employee, notes..."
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
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="all">All Types</option>
            <option value="CALL">Call</option>
            <option value="EMAIL">Email</option>
            <option value="MEETING">Meeting</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="SOCIAL">Social Media</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
      </div>

      {filteredFollowUps.length === 0 ? (
        <EmptyState title="No follow-ups found" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filteredFollowUps.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{item.lead_name}</h3>
                    <p className="text-xs text-slate-500">{item.company || "—"}</p>
                  </div>
                  <Badge>{item.lead_status}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400 block">Type</span>
                    <span className="font-semibold">{item.followup_type || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Assigned To</span>
                    <span className="font-semibold">{item.assigned_user_name || "—"}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FiCalendar size={12} className="text-slate-400" />
                    {formatDate(item.followup_date)}
                  </div>
                  <div className="text-indigo-600 font-medium">
                    Next: {formatDate(item.next_followup_date)}
                  </div>
                </div>

                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {item.notes || "No notes"}
                </p>

                <button
                  type="button"
                  onClick={() => handleRequestFollowup(item.id, item.assigned_to)}
                  className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <FiSend size={13} /> Request Follow-up
                </button>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Lead</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Assigned To</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Next Date</th>
                    <th className="p-4">Notes</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredFollowUps.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{item.lead_name}</div>
                        <div className="text-xs text-slate-500">{item.company || "—"}</div>
                      </td>
                      <td className="p-4">
                        <Badge color="indigo">{item.followup_type || "OTHER"}</Badge>
                      </td>
                      <td className="p-4 text-slate-700">{item.assigned_user_name || "—"}</td>
                      <td className="p-4 text-slate-600">{formatDate(item.followup_date)}</td>
                      <td className="p-4 text-indigo-600 font-medium">
                        {formatDate(item.next_followup_date)}
                      </td>
                      <td className="p-4 text-slate-600 max-w-xs truncate">{item.notes || "—"}</td>
                      <td className="p-4 text-center">
                        <Badge>{item.lead_status}</Badge>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRequestFollowup(item.id, item.assigned_to)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <FiSend size={12} /> Remind
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FollowUps;
=======


  useEffect(() => {
    fetchFollowups();
  }, [])

  // ✅ Real-time Socket Updates
  useSocket("followup:created", fetchFollowups);
  useSocket("lead:updated", fetchFollowups);
  return (
    <div className="p-8 w-full bg-gray-50">

      {/* TITLE */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Follow Ups</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">
          View and track work follow ups based on leads and assignments.
        </p>
        <div className='flex flex-col lg:flex-row lg:justify-between lg:items-end gap-4 mt-5'>
          <div className="relative w-full lg:w-80">
            <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
            <input
              type="search"
              placeholder="Search leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-gray-200 focus:ring-2 focus:ring-blue-100 shadow-sm 
                             transition hover:shadow-md outline-none"
            />
          </div>
          {/* STATUS FILTER */}
          <div className='grid grid-cols-2 lg:flex lg:space-x-4 gap-2 lg:gap-0'>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 shadow-sm hover:cursor-pointer outline-none focus:ring-2 focus:ring-blue-100 text-sm font-medium"
            >
              <option value="all">All Status</option>
              <option value="NEW">New</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="FOLLOW_UP">Follow Up</option>
              <option value="CONVERTED">Converted</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 shadow-sm hover:cursor-pointer outline-none focus:ring-2 focus:ring-blue-100 text-sm font-medium"
            >
              <option value="all">All Types</option>
              <option value="CALL">Call</option>
              <option value="MEETING">Meeting</option>
              <option value="WHATSAPP">Whatsapp</option>
              <option value="SOCIAL">Social Media</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE / CARD VIEW */}
      <div className="bg-white rounded-2xl shadow-lg border-gray-200 overflow-hidden">
        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">

          <table className="w-full text-sm text-left">

            {/* HEADER */}
            <thead className="bg-gray-100 text-gray-700 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Lead ID</th>
                <th className="px-4 py-3 font-semibold">Lead Name</th>
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Assigned To</th>
                <th className="px-4 py-3 font-semibold">Follow Up Date</th>
                <th className="px-4 py-3 font-semibold">Next Date</th>
                <th className="px-4 py-3 font-semibold">Notes</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>

            {/* BODY */}
            <tbody>
              {filteredFollowUps.length > 0 ? (
                filteredFollowUps.map((item, index) => (
                  <tr
                    key={item.id}
                    className={` transition
                ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                hover:bg-blue-50`}
                  >
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">{item.lead_id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {item.lead_name}
                    </td>
                    <td className="px-4 py-3">
                      {item.company || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">
                        {item.followup_type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {item.assigned_user_name || "-"}
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(item.followup_date)}
                    </td>
                    <td className="px-4 py-3">
                      {item.next_followup_date
                        ? formatDate(item.next_followup_date)
                        : "-"}
                    </td>
                    <td className="px-4 py-3 max-w-[280px] truncate text-gray-600">
                      {item.notes}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${item.lead_status === "CONVERTED"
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
                    <td className="px-4 py-3">
                      <button onClick={() => handleMessage(item.id, item.assigned_to)} className='bg-green-100 text-green-600 hover:cursor-pointer hover:bg-green-600 rounded-lg p-2 text-xs hover:text-white'>Request Followup</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="9"
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    No follow-ups found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARDS */}
        <div className="md:hidden grid grid-cols-1 gap-4 p-4 bg-gray-50">
          {filteredFollowUps.length > 0 ? (
            filteredFollowUps.map((item) => (
              <div key={item.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 animate-fadeInUp">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{item.lead_name}</h3>
                    <div className="flex gap-2 items-center mt-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {item.id}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lead: {item.lead_id}</span>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${item.lead_status === "CONVERTED" ? "bg-emerald-100 text-emerald-700" :
                    item.lead_status === "LOST" ? "bg-rose-100 text-rose-700" :
                      item.lead_status === "IN_PROGRESS" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                    }`}>
                    {item.lead_status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-slate-50 p-3 rounded-xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Followup Type</p>
                    <p className="text-xs font-bold text-indigo-600">{item.followup_type}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Assigned To</p>
                    <p className="text-xs font-bold text-slate-700 truncate">{item.assigned_user_name || "N/A"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold text-slate-500 mb-4 px-1">
                  <div className="flex items-center gap-1.5 flex-1">
                    <FiCalendar className="text-slate-300" />
                    <span>{formatDate(item.followup_date)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-1 text-indigo-500">
                    <FiCalendar className="text-indigo-300" />
                    <span>Next: {item.next_followup_date ? formatDate(item.next_followup_date) : "N/A"}</span>
                  </div>
                </div>

                <div className="bg-slate-50/50 p-3 rounded-xl border border-dashed border-slate-200 mb-5">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Notes</p>
                  <p className="text-xs text-slate-600 leading-relaxed italic line-clamp-2">"{item.notes}"</p>
                </div>

                <button
                  onClick={() => handleMessage(item.id, item.assigned_to)}
                  className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-50 hover:bg-emerald-700 active:scale-95 transition-all text-xs flex items-center justify-center gap-2"
                >
                  Request Followup
                </button>
              </div>
            ))
          ) : (
            <div className="p-10 text-center text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">
              No follow-ups found
            </div>
          )}
        </div>
      </div>

    </div>

  )
}

export default FollowUps
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
