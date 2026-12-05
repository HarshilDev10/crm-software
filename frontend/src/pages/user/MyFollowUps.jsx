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
    </div>
  );
};

export default MyFollowUps;
