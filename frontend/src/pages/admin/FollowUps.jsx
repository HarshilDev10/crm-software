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
      toast.error("Failed to send follow-up request");
    }
  };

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
