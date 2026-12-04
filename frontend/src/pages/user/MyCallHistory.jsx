<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiSearch, FiSmartphone } from "react-icons/fi";
import { RiPhoneLine } from "react-icons/ri";
import api from "../../utils/RoutingApi";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
=======
import React, { useState, useEffect } from "react";
import { FiPhone, FiUser, FiClock, FiActivity, FiSearch, FiLayers, FiShield, FiSmartphone } from "react-icons/fi";
import { RiPhoneLine, RiRecordCircleLine } from "react-icons/ri";
import api from "../../utils/RoutingApi";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const MyCallHistory = () => {
  const [callHistory, setCallHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
<<<<<<< HEAD
  const [loading, setLoading] = useState(true);

  const fetchCallHistory = useCallback(async () => {
    try {
      const response = await api.get("/calls/history");
      setCallHistory(response.data || []);
    } catch {
      toast.error("Failed to load call history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCallHistory();
  }, [fetchCallHistory]);

  const filtered = callHistory.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      (item.contact_name || "").toLowerCase().includes(query) ||
      (item.phone || "").toLowerCase().includes(query) ||
      (item.notes || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading call history..." />;
  }

  return (
    <div>
      <PageHeader
        title="Call History"
        subtitle="Log of your recent lead calls and dispositions."
        actions={
          <span className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-semibold">
            <RiPhoneLine size={15} /> {filtered.length} Calls
          </span>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6">
        <div className="relative w-full sm:w-96">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by contact, phone, or notes..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
=======

  const fetchCallHistory = async () => {
    try {
      const response = await api.get("/calls/history");
      setCallHistory(response.data || []);
    } catch (err) {
      console.error("Failed to fetch call history", err);
    }
  };

  const formatCallDateTime = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).replace(",", " •");
  };

  useEffect(() => {
    fetchCallHistory();
  }, []);

  const filteredHistory = callHistory.filter(item =>
    (item.contact_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.phone || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.notes || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Call History
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Log of your recent lead calls and results.</p>
        </div>
        <div className="px-5 py-2.5 bg-blue-50 text-blue-600 rounded-2xl text-xs font-black uppercase tracking-widest border border-blue-100 flex items-center gap-2 shadow-sm">
          <RiPhoneLine size={18} /> {filteredHistory.length} Calls Logged
        </div>
      </div>

      {/* SEARCH */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by name or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-medium text-slate-700"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          />
        </div>
      </div>

<<<<<<< HEAD
      {filtered.length === 0 ? (
        <EmptyState title="No call logs found" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filtered.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{item.contact_name || "Unknown"}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <FiSmartphone size={12} /> {item.phone}
                    </p>
                  </div>
                  <Badge>{(item.status || "").replace("_", " ")}</Badge>
                </div>
                <p className="text-xs text-slate-400">{formatDateTime(item.call_time)}</p>
                {item.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {item.notes}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Contact</th>
                    <th className="p-4 text-center">Result</th>
                    <th className="p-4">Notes</th>
                    <th className="p-4 text-center">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{item.contact_name || "—"}</div>
                        <div className="text-xs text-slate-500">{item.phone}</div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{(item.status || "").replace("_", " ")}</Badge>
                      </td>
                      <td className="p-4 text-slate-600 max-w-sm truncate">{item.notes || "—"}</td>
                      <td className="p-4 text-center text-xs text-slate-600">
                        {formatDateTime(item.call_time)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
=======
      {/* MOBILE LIST */}
      <div className="grid grid-cols-1 md:hidden gap-6">
        {filteredHistory.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-300">No call history found.</div>
        ) : (
          filteredHistory.map((item, index) => (
            <div
              key={item.id}
              className="glass-card p-6 rounded-[2rem] border border-slate-100 shadow-lg animate-fadeInUp relative overflow-hidden"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>

              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight flex items-center gap-2">
                    {item.contact_name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold mt-1">
                    <FiSmartphone size={12} /> {item.phone}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${item.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    item.status === 'failed' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                      item.status === 'busy' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                        'bg-slate-50 text-slate-500 border-slate-100'
                  }`}>
                  {item.status.replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 pt-4 border-t border-slate-50">
                <div>
                  <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Lead Info</label>
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mt-1">
                    <FiShield size={12} className="text-blue-400" /> Lead ID: #{item.lead_id}
                  </div>
                </div>
                <div>
                  <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Call Time</label>
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mt-1">
                    <FiClock size={12} className="text-blue-400" /> {formatCallDateTime(item.call_time)}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider mb-2 block font-mono">Call Notes</label>
                <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-600 leading-relaxed font-medium italic border border-slate-100">
                  {item.notes || "No notes recorded for this call."}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden md:block glass-card rounded-[2rem] border border-slate-200/60 shadow-xl overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-5 font-black text-[11px] uppercase tracking-widest">Contact Details</th>
                <th className="p-5 font-black text-[11px] uppercase tracking-widest text-center">Result</th>
                <th className="p-5 font-black text-[11px] uppercase tracking-widest">Call Notes</th>
                <th className="p-5 font-black text-[11px] uppercase tracking-widest text-center">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr><td colSpan="4" className="p-10 text-center text-slate-300 italic">No call logs available.</td></tr>
              ) : (
                filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="p-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                          <FiUser size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{item.contact_name}</div>
                          <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5 uppercase tracking-tighter">
                            <RiPhoneLine size={10} /> {item.phone} • Lead #{item.lead_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border ${item.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          item.status === 'failed' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                            item.status === 'busy' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                              'bg-slate-50 text-slate-500 border-slate-100'
                        }`}>
                        {item.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-5 max-w-sm">
                      <div className="text-xs text-slate-500 font-medium italic line-clamp-2" title={item.notes}>
                        {item.notes ? `"${item.notes}"` : "No notes documented."}
                      </div>
                    </td>
                    <td className="p-5 text-center">
                      <div className="inline-flex flex-col items-center gap-1 px-4 py-2 bg-slate-50 rounded-[1rem] border border-slate-100">
                        <div className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                          <FiClock size={12} className="text-blue-500" /> {formatCallDateTime(item.call_time).split(" •")[1]}
                        </div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          {formatCallDateTime(item.call_time).split(" •")[0]}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

export default MyCallHistory;
