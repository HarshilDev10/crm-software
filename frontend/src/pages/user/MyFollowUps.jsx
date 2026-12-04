<<<<<<< HEAD
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCalendar, FiSearch } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const MyFollowUps = () => {
  const [followups, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchFollowUps = useCallback(async () => {
    try {
      const res = await api.get("/user/followups");
      setFollowUps(res.data || []);
    } catch {
      toast.error("Failed to load follow-ups");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFollowUps();
  }, [fetchFollowUps]);

  useSocket("followup:created", fetchFollowUps);

  const filtered = followups.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      (item.lead_name || "").toLowerCase().includes(query) ||
      (item.company || "").toLowerCase().includes(query) ||
      (item.notes || "").toLowerCase().includes(query) ||
      (item.followup_type || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Loading follow-ups..." />;
  }

  return (
    <div>
      <PageHeader
        title="My Follow-Ups"
        subtitle="History of your lead calls, meetings, and scheduled next follow-ups."
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search follow-ups..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white outline-none"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {filtered.length} Entries
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No follow-ups recorded" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:hidden gap-4">
            {filtered.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{item.lead_name}</h3>
                    <p className="text-xs text-slate-500">{item.company || "—"}</p>
                  </div>
                  <Badge color="indigo">{item.followup_type || "OTHER"}</Badge>
                </div>

                <div className="flex justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <FiCalendar size={12} className="text-slate-400" />
                    {formatDate(item.followup_date)}
                  </span>
                  <span className="text-amber-600 font-semibold">
                    Next: {formatDate(item.next_followup_date)}
                  </span>
                </div>

                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {item.notes || "No notes"}
                </p>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Lead</th>
                    <th className="p-4 text-center">Type</th>
                    <th className="p-4 text-center">Follow-Up Date</th>
                    <th className="p-4 text-center">Next Date</th>
                    <th className="p-4">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{item.lead_name}</div>
                        <div className="text-xs text-slate-500">{item.company || "—"}</div>
                      </td>
                      <td className="p-4 text-center">
                        <Badge color="indigo">{item.followup_type || "OTHER"}</Badge>
                      </td>
                      <td className="p-4 text-center text-slate-600">
                        {formatDate(item.followup_date)}
                      </td>
                      <td className="p-4 text-center text-amber-600 font-medium">
                        {formatDate(item.next_followup_date)}
                      </td>
                      <td className="p-4 text-slate-600 max-w-sm truncate">
                        {item.notes || "—"}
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
import React, { useState, useEffect } from "react";
import { FiClock, FiCalendar, FiUser, FiBriefcase, FiZap, FiActivity, FiSearch } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";

const MyFollowUps = () => {
  const [followups, setFollowUps] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchFollowUps = async () => {
    try {
      const res = await api.get("/user/followups");
      setFollowUps(res.data);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load follow-ups");
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("followup:created", fetchFollowUps);

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredFollowups = followups.filter(f =>
    (f.lead_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.company || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.notes || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.followup_type || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(f.lead_id || "").includes(searchTerm)
  );

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            My Follow-ups
          </h1>
          <p className="text-slate-500 mt-1 font-medium">History of your lead calls and follow-up notes.</p>
        </div>
      </div>

      {/* SEARCH */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search follow-ups..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>
        <div className="w-full sm:w-auto text-center sm:text-left text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
          {filteredFollowups.length} Entries
        </div>
      </div>

      {/* MOBILE TIMELINE VIEW */}
      <div className="grid grid-cols-1 md:hidden gap-6 pb-10">
        {filteredFollowups.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-slate-100 italic text-slate-400">No follow-ups found.</div>
        ) : (
          filteredFollowups.map((item, index) => (
            <div
              key={item.id}
              className="glass-card p-6 rounded-2xl border border-slate-100 shadow-lg animate-fadeInUp relative overflow-hidden"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"></div>

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{item.lead_name}</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter">LEAD ID: {item.lead_id}</p>
                </div>
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                  {item.followup_type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-slate-50">
                <div>
                  <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Date</label>
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mt-0.5"><FiCalendar size={12} className="text-blue-400" /> {formatDate(item.followup_date)}</div>
                </div>
                <div>
                  <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Next Follow-up</label>
                  <div className="text-xs font-bold text-amber-600 flex items-center gap-1.5 mt-0.5"><FiZap size={12} /> {formatDate(item.next_followup_date)}</div>
                </div>
              </div>

              <div>
                <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider mb-2 block font-mono">Notes</label>
                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 leading-relaxed font-medium">
                  {item.notes}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-xl overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest">Lead Name</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Type</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Follow-up Date</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest text-center">Next Date</th>
                <th className="p-4 font-black text-[11px] uppercase tracking-widest">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 italic">
              {filteredFollowups.length === 0 ? (
                <tr><td colSpan="5" className="p-10 text-center text-slate-300 italic">No follow-ups available.</td></tr>
              ) : (
                filteredFollowups.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-800">{item.lead_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{item.company || "LEAD"}</div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-1 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-slate-100">
                        {item.followup_type}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5"><FiCalendar size={12} className="text-blue-400" /> {formatDate(item.followup_date)}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="text-xs font-black text-amber-600 flex items-center justify-center gap-1.5 uppercase tracking-tighter"><FiZap size={12} /> {formatDate(item.next_followup_date)}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-xs text-slate-500 max-w-xs truncate font-medium hover:whitespace-normal transition-all" title={item.notes}>{item.notes}</div>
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

export default MyFollowUps;
