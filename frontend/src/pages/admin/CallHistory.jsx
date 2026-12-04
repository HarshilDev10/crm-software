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

const CallHistory = () => {
  const [callHistory, setCallHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchCallHistory = useCallback(async () => {
    try {
      const response = await api.get("/admin/calls/history");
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
          />
        </div>
      </div>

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
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CallHistory;
