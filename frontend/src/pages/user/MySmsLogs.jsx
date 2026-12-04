<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiMessageSquare, FiSearch, FiSmartphone } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
=======
import React, { useState, useEffect } from "react";
import { FiMessageSquare, FiSmartphone, FiClock, FiActivity, FiSearch, FiLayers, FiShield } from "react-icons/fi";
import api from "../../utils/RoutingApi";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const MySmsLogs = () => {
  const [smsHistory, setSmsHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
<<<<<<< HEAD
  const [loading, setLoading] = useState(true);

  const fetchSmsHistory = useCallback(async () => {
    try {
      const response = await api.get("/sms/history");
      setSmsHistory(response.data || []);
    } catch {
      toast.error("Failed to load SMS history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSmsHistory();
  }, [fetchSmsHistory]);

  const filtered = smsHistory.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      (item.lead_name || "").toLowerCase().includes(query) ||
      (item.phone || "").toLowerCase().includes(query) ||
      (item.message || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading SMS logs..." />;
  }

  return (
    <div>
      <PageHeader
        title="SMS History"
        subtitle="Log of Twilio SMS messages sent to your leads."
        actions={
          <span className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-semibold">
            <FiMessageSquare size={15} /> {filtered.length} Messages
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
            placeholder="Search by lead, phone, or message..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
=======

  const fetchSmsHistory = async () => {
    try {
      const response = await api.get("/sms/history");
      setSmsHistory(response.data || []);
    } catch (err) {
      console.error("Failed to fetch SMS history", err);
    }
  };

  const formatSmsDateTime = (value) => {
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
    fetchSmsHistory();
  }, []);

  const filteredHistory = smsHistory.filter(item =>
    (item.lead_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.phone || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.message || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            SMS History
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Log of messages sent to your leads.</p>
        </div>
        <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest border border-blue-100 flex items-center gap-2">
          <FiMessageSquare /> {filteredHistory.length} Messages Sent
        </div>
      </div>

      {/* SEARCH & FILTER */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by name or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-medium text-slate-700"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          />
        </div>
      </div>

<<<<<<< HEAD
      {filtered.length === 0 ? (
        <EmptyState title="No SMS logs found" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filtered.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{item.lead_name || "Unknown"}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <FiSmartphone size={12} /> {item.phone}
                    </p>
                  </div>
                  <Badge>{item.status}</Badge>
                </div>
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  "{item.message}"
                </p>
                <p className="text-xs text-slate-400">{formatDateTime(item.created_at)}</p>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Lead / Phone</th>
                    <th className="p-4">Message</th>
                    <th className="p-4 text-center">Twilio SID</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{item.lead_name || "—"}</div>
                        <div className="text-xs text-slate-500">{item.phone}</div>
                      </td>
                      <td className="p-4 text-slate-600 max-w-xs truncate" title={item.message}>
                        {item.message}
                      </td>
                      <td className="p-4 text-center">
                        <code className="text-[11px] bg-slate-100 text-slate-700 px-2 py-1 rounded">
                          {item.twilio_sid || "—"}
                        </code>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{item.status}</Badge>
                      </td>
                      <td className="p-4 text-center text-xs text-slate-600">
                        {formatDateTime(item.created_at)}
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
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-300">No matching SMS logs found.</div>
        ) : (
          filteredHistory.map((item, index) => (
            <div
              key={item.id}
              className="glass-card p-6 rounded-2xl border border-slate-100 shadow-lg animate-fadeInUp relative overflow-hidden"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="absolute top-0 right-0 w-24 h-24 -mt-8 -mr-8 bg-blue-50 rounded-full opacity-50"></div>

              <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{item.lead_name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold mt-1">
                    <FiSmartphone size={12} /> {item.phone}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${item.status === 'sent' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    item.status === 'failed' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                  }`}>
                  {item.status}
                </span>
              </div>

              <div className="mb-4 relative z-10">
                <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider mb-2 block">Message</label>
                <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-600 leading-relaxed font-medium italic border border-slate-100">
                  "{item.message}"
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-50 text-[10px] text-slate-400 font-bold uppercase relative z-10">
                <div className="flex items-center gap-2">
                  <FiShield className="text-indigo-400" /> ID: {item.twilio_sid?.substring(0, 12)}...
                </div>
                <div className="flex items-center gap-1.5">
                  <FiClock size={12} className="text-blue-400" /> {formatSmsDateTime(item.created_at)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden md:block glass-card rounded-[1.5rem] border border-slate-200/60 shadow-xl overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest">Lead Details</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest">Message</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Twilio SID</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Status</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr><td colSpan="5" className="p-10 text-center text-slate-300 italic">No SMS logs available.</td></tr>
              ) : (
                filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-800">{item.lead_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5"><FiSmartphone size={10} /> {item.phone}</div>
                    </td>
                    <td className="p-4 max-w-xs">
                      <div className="text-xs text-slate-600 font-medium line-clamp-2 italic" title={item.message}>"{item.message}"</div>
                    </td>
                    <td className="p-4 text-center">
                      <code className="text-[9px] font-mono text-indigo-400 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100">{item.twilio_sid || "System"}</code>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${item.status === 'sent' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          item.status === 'failed' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                        }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl text-xs font-bold text-slate-600">
                        <FiClock size={12} className="text-blue-400" />
                        {formatSmsDateTime(item.created_at)}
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

export default MySmsLogs;
