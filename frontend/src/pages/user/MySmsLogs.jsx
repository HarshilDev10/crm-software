import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiMessageSquare, FiSearch, FiSmartphone } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const MySmsLogs = () => {
  const [smsHistory, setSmsHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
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
          />
        </div>
      </div>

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
    </div>
  );
};

export default MySmsLogs;
