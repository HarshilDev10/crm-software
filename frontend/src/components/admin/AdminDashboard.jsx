import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiTrendingUp,
  FiAlertTriangle,
  FiClock,
  FiBarChart2,
  FiBriefcase,
  FiCheckCircle,
  FiActivity,
  FiUserCheck,
} from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDateTime } from "../../utils/formatters";
import PageHeader from "../common/PageHeader";
import StatCard from "../common/StatCard";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import LoadingSpinner from "../common/LoadingSpinner";
import EmptyState from "../common/EmptyState";

const PIE_COLORS = {
  Converted: "#10b981",
  Lost: "#94a3b8",
  Pending: "#2563eb",
};

const TASK_BAR_COLORS = ["#94a3b8", "#2563eb", "#4f46e5", "#ef4444"];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-white p-3 rounded-xl shadow-lg border border-slate-200 min-w-[130px]">
      {label && (
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 border-b border-slate-100 pb-1">
          {label}
        </p>
      )}
      {payload.map((item, idx) => (
        <div key={idx} className="flex justify-between items-center gap-4 py-0.5 text-xs">
          <span className="font-semibold text-slate-600">{item.name}:</span>
          <span className="font-bold text-slate-900">{item.value}</span>
        </div>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Drill-down modal state for Converted / Lost / Today's leads
  const [leadModal, setLeadModal] = useState({ open: false, title: "", rows: [] });

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/dashboard/admin");
      setSummary(response.data);
    } catch (err) {
      console.error("Dashboard load error:", err);
      setError("Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Refresh dashboard automatically when any core CRM item changes
  useSocket("lead:created", fetchDashboard);
  useSocket("lead:updated", fetchDashboard);
  useSocket("lead:deleted", fetchDashboard);
  useSocket("lead:assigned", fetchDashboard);
  useSocket("task:created", fetchDashboard);
  useSocket("task:updated", fetchDashboard);
  useSocket("task:deleted", fetchDashboard);
  useSocket("attendance:updated", fetchDashboard);

  const openLeadDrilldown = async (url, title) => {
    try {
      const response = await api.get(url);
      setLeadModal({ open: true, title, rows: response.data || [] });
    } catch (err) {
      console.error("Failed to open lead details:", err);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading CRM overview..." />;
  }

  if (error || !summary) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm">
        {error || "Unable to display dashboard."}
      </div>
    );
  }

  const leads = summary.leads || {};
  const tasks = summary.tasks || {};
  const org = summary.organization || {};
  const attendanceToday = summary.attendanceToday || {};

  const totalLeads = Number(leads.totalLeads || 0);
  const convertedLeads = Number(leads.convertedLeads || 0);
  const lostLeads = Number(leads.lostLeads || 0);
  const pendingLeads = Number(leads.pendingLeads || 0);

  const pendingTasksCount =
    Number(tasks.todoTasks || 0) + Number(tasks.inProgressTasks || 0);

  const conversionRate = totalLeads ? ((convertedLeads / totalLeads) * 100).toFixed(1) : "0.0";
  const lostRate = totalLeads ? ((lostLeads / totalLeads) * 100).toFixed(1) : "0.0";

  const taskDistributionData = [
    { name: "To Do", tasks: Number(tasks.todoTasks || 0) },
    { name: "In Progress", tasks: Number(tasks.inProgressTasks || 0) },
    { name: "Completed", tasks: Number(tasks.completedTasks || 0) },
    { name: "Overdue", tasks: Number(tasks.overdueTasks || 0) },
  ];

  const leadBreakdownData = [
    { name: "Converted", value: convertedLeads },
    { name: "Lost", value: lostLeads },
    { name: "Pending", value: pendingLeads },
  ].filter((item) => item.value > 0);

  const leadTrendData = (summary.leadTrends || []).map((row) => ({
    month: row.month,
    Total: Number(row.total || 0),
    Converted: Number(row.converted || 0),
    Lost: Number(row.lost || 0),
  }));

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of leads, tasks, attendance, and team activity."
      />

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="Total Leads"
          value={totalLeads}
          subtitle={`${leads.leadsThisMonth || 0} added this month`}
          badgeText="View all leads"
          icon={FiUsers}
          color="blue"
          onClick={() => navigate("/admin/leads")}
        />
        <StatCard
          title="Converted Leads"
          value={convertedLeads}
          subtitle="Successfully closed"
          badgeText={`${conversionRate}% conversion rate`}
          icon={FiTrendingUp}
          color="emerald"
          onClick={() => openLeadDrilldown("/leads/data/converted", "Converted Leads")}
        />
        <StatCard
          title="Lost Leads"
          value={lostLeads}
          subtitle="Closed as lost"
          badgeText={`${lostRate}% of total leads`}
          icon={FiAlertTriangle}
          color="rose"
          onClick={() => openLeadDrilldown("/leads/data/lost", "Lost Leads")}
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasksCount}
          subtitle={`${tasks.overdueTasks || 0} overdue`}
          badgeText={`${tasks.completedTasks || 0} completed`}
          icon={FiClock}
          color="amber"
          onClick={() => navigate("/admin/tasks")}
        />
      </div>

      {/* Attendance & Organization Snapshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="Checked In Today"
          value={attendanceToday.checkedInToday || 0}
          subtitle={`Out of ${org.totalEmployees || 0} employees`}
          badgeText={`${attendanceToday.presentToday || 0} Present • ${attendanceToday.lateToday || 0} Late`}
          icon={FiUserCheck}
          color="indigo"
          onClick={() => navigate("/admin/attendance")}
        />
        <StatCard
          title="Today's New Leads"
          value={leads.leadsToday || 0}
          subtitle="Captured today"
          icon={FiActivity}
          color="blue"
          onClick={() => openLeadDrilldown("/leads/data/today", "Today's Leads")}
        />
        <StatCard
          title="Departments"
          value={org.totalDepartments || 0}
          subtitle="Active org units"
          icon={FiBriefcase}
          color="indigo"
          onClick={() => navigate("/admin/departments")}
        />
        <StatCard
          title="Designations"
          value={org.totalDesignations || 0}
          subtitle="Defined job roles"
          icon={FiCheckCircle}
          color="emerald"
          onClick={() => navigate("/admin/designations")}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Lead Trend Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Lead Trend</h2>
              <p className="text-xs text-slate-500">Monthly leads vs conversions</p>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <FiTrendingUp size={18} />
            </div>
          </div>

          {leadTrendData.length === 0 ? (
            <EmptyState title="No lead trend data" description="Leads added over time will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height={270}>
              <LineChart data={leadTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="Total" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Converted" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Lost" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Task Distribution Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Task Distribution</h2>
              <p className="text-xs text-slate-500">Current tasks by stage</p>
            </div>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <FiBarChart2 size={18} />
            </div>
          </div>

          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={taskDistributionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="tasks" name="Tasks" radius={[8, 8, 0, 0]} barSize={38}>
                {taskDistributionData.map((entry, idx) => (
                  <Cell key={entry.name} fill={TASK_BAR_COLORS[idx]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Second Row: Lead Breakdown Pie + Recent Leads + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leads Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:h-[380px] flex flex-col">
          <div className="shrink-0 mb-3">
            <h2 className="text-base font-bold text-slate-800">Leads Breakdown</h2>
            <p className="text-xs text-slate-500 mt-0.5">Converted vs Lost vs Pending</p>
          </div>

          {leadBreakdownData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState title="No leads yet" description="Lead status distribution will show here." />
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={leadBreakdownData}
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={6}
                    dataKey="value"
                  >
                    {leadBreakdownData.map((entry) => (
                      <Cell key={entry.name} fill={PIE_COLORS[entry.name] || "#2563eb"} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend verticalAlign="bottom" iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Leads Card (Scrollable) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[360px] lg:h-[380px] flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-800">Recent Leads</h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {(summary.recentLeads || []).length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate("/admin/leads")}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          {(summary.recentLeads || []).length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState title="No leads yet" />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide divide-y divide-slate-100">
              {summary.recentLeads.map((lead) => (
                <div key={lead.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{lead.name}</p>
                    <p className="text-xs text-slate-500 truncate">{lead.company || "No company"}</p>
                  </div>
                  <Badge>{lead.lead_status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activities Feed (Scrollable) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[360px] lg:h-[380px] flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100 shrink-0">
            <h2 className="text-base font-bold text-slate-800">Recent Activities</h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {(summary.recentActivities || []).length}
            </span>
          </div>

          {(summary.recentActivities || []).length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState title="No recent activities" />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide space-y-2.5">
              {summary.recentActivities.map((activity, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                      {activity.activity_type}
                    </p>
                    <p className="text-sm font-semibold text-slate-800 truncate mt-0.5">
                      {activity.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTime(activity.created_at)}
                    </p>
                  </div>
                  <Badge>{activity.detail}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lead Drilldown Modal */}
      <Modal
        isOpen={leadModal.open}
        onClose={() => setLeadModal({ open: false, title: "", rows: [] })}
        title={leadModal.title}
        maxWidth="max-w-3xl"
      >
        {leadModal.rows.length === 0 ? (
          <EmptyState title="No leads in this category" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Company</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leadModal.rows.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-800">{lead.name}</td>
                    <td className="p-3 text-slate-600">{lead.company || "—"}</td>
                    <td className="p-3 text-xs text-slate-600">
                      <div>{lead.email || "—"}</div>
                      <div className="text-slate-400">{lead.phone || "—"}</div>
                    </td>
                    <td className="p-3">
                      <Badge>{lead.priority}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboard;
