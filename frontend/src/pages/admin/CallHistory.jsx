import React, { useState, useEffect } from "react";
import { FiUser, FiClock, FiSearch, FiSmartphone } from "react-icons/fi";
import { RiPhoneLine } from "react-icons/ri";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";

const CallHistory = () => {
  const [callHistory, setCallHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchCallHistory = async () => {
    try {
      const response = await api.get("/admin/calls/history");
      setCallHistory(response.data || []);
    } catch (err) {
      console.error("Failed to fetch call history", err);
      toast.error("Failed to load call history");
    } finally {
      setLoading(false);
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
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading...</div>
      ) : (
        <div className="glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden">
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
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                            item.status === "completed"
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
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CallHistory;
