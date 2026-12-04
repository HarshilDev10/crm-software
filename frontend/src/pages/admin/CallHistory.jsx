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
import { FiUser, FiClock, FiSearch, FiSmartphone } from "react-icons/fi";
import { RiPhoneLine } from "react-icons/ri";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

const CallHistory = () => {
  const [callHistory, setCallHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

<<<<<<< HEAD
  const fetchCallHistory = useCallback(async () => {
    try {
      const response = await api.get("/admin/calls/history");
      setCallHistory(response.data || []);
    } catch {
=======
  const fetchCallHistory = async () => {
    try {
      const response = await api.get("/admin/calls/history");
      setCallHistory(response.data || []);
    } catch (err) {
      console.error("Failed to fetch call history", err);
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
      toast.error("Failed to load call history");
    } finally {
      setLoading(false);
    }
<<<<<<< HEAD
  }, []);

  useEffect(() => {
    fetchCallHistory();
  }, [fetchCallHistory]);

  const filtered = callHistory.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      (item.contact_name || "").toLowerCase().includes(query) ||
      (item.phone || "").toLowerCase().includes(query) ||
      (item.notes || "").toLowerCase().includes(query) ||
      (item.user_name || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading call history..." />;
  }

  return (
    <div>
      <PageHeader
        title="Call History (All Users)"
        subtitle="Audit outbound and inbound lead call logs across the team."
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
            placeholder="Search by employee, contact, phone, notes..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none"
=======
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

  const filteredHistory = callHistory.filter(
    (item) =>
      (item.contact_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.phone || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.notes || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.user_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Call History (All Users)
          </h1>
          <p className="text-slate-500 mt-1 font-medium">View call logs across all team members.</p>
        </div>
        <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold uppercase tracking-widest border border-blue-100 flex items-center gap-2">
          <RiPhoneLine size={18} /> {filteredHistory.length} Calls
        </div>
      </div>

      <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm mb-6">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by user, contact, phone, notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-slate-700"
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          />
        </div>
      </div>

<<<<<<< HEAD
      {filtered.length === 0 ? (
        <EmptyState title="No call history found" />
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
                <p className="text-xs text-slate-500">By {item.user_name || "—"} • {formatDateTime(item.call_time)}</p>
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
                    <th className="p-4">Employee</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4">Notes</th>
                    <th className="p-4 text-center">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="p-4 font-medium text-slate-800">{item.user_name || "—"}</td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{item.contact_name || "—"}</div>
                        <div className="text-xs text-slate-500">{item.phone}</div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge>{(item.status || "").replace("_", " ")}</Badge>
                      </td>
                      <td className="p-4 text-slate-600 max-w-xs truncate">{item.notes || "—"}</td>
                      <td className="p-4 text-center text-xs text-slate-600">
                        {formatDateTime(item.call_time)}
                      </td>
                    </tr>
                  ))}
=======
      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading...</div>
      ) : (
        <>
          <div className="glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-4 font-semibold text-sm">User</th>
                    <th className="p-4 font-semibold text-sm">Contact</th>
                    <th className="p-4 font-semibold text-sm text-center">Status</th>
                    <th className="p-4 font-semibold text-sm">Notes</th>
                    <th className="p-4 font-semibold text-sm text-center">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-10 text-center text-slate-400 italic">
                        No call history found.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                              <FiUser size={14} />
                            </div>
                            <span className="font-medium text-slate-800">{item.user_name || "—"}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-slate-800">{item.contact_name || "—"}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <FiSmartphone size={10} /> {item.phone}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold uppercase ${item.status === "completed"
                              ? "bg-emerald-100 text-emerald-700"
                              : item.status === "failed"
                                ? "bg-rose-100 text-rose-700"
                                : item.status === "busy"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                          >
                            {(item.status || "").replace("_", " ")}
                          </span>
                        </td>
                        <td className="p-4 max-w-xs">
                          <div className="text-sm text-slate-600 line-clamp-2" title={item.notes}>
                            {item.notes || "—"}
                          </div>
                        </td>
                        <td className="p-4 text-center text-sm text-slate-600 whitespace-nowrap">
                          {formatCallDateTime(item.call_time)}
                        </td>
                      </tr>
                    ))
                  )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                </tbody>
              </table>
            </div>
          </div>
<<<<<<< HEAD
=======
          <div className="md:hidden space-y-4">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-10 text-slate-400 italic">
                No call history found.
              </div>
            ) : (
              filteredHistory.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                        <FiUser size={18} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{item.contact_name || "Unknown"}</h3>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <FiSmartphone size={10} /> {item.phone}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-400 block">{formatCallDateTime(item.call_time).split('•')[0]}</span>
                      <span className="text-xs text-slate-400 block mt-0.5">{formatCallDateTime(item.call_time).split('•')[1]}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${item.status === "completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : item.status === "failed"
                          ? "bg-rose-100 text-rose-700"
                          : item.status === "busy"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                    >
                      {(item.status || "").replace("_", " ")}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      by {item.user_name || "—"}
                    </span>
                  </div>

                  {item.notes && (
                    <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 italic border border-slate-100">
                      "{item.notes}"
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
        </>
      )}
    </div>
  );
};

export default CallHistory;
