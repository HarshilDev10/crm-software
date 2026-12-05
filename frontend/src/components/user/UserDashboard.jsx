import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiUsers,
  FiCheckCircle,
  FiBriefcase,
  FiCalendar,
  FiClock,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../common/PageHeader";
import StatCard from "../common/StatCard";
import Badge from "../common/Badge";
import LoadingSpinner from "../common/LoadingSpinner";
import EmptyState from "../common/EmptyState";

const UserDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/dashboard/user");
      setData(response.data);
    } catch (err) {
      console.error("Error fetching user dashboard:", err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useSocket("lead:created", fetchDashboard);
  useSocket("lead:updated", fetchDashboard);
  useSocket("lead:assigned", fetchDashboard);
  useSocket("task:created", fetchDashboard);
  useSocket("task:updated", fetchDashboard);
  useSocket("task:deleted", fetchDashboard);
  useSocket("project:created", fetchDashboard);
  useSocket("project:updated", fetchDashboard);
  useSocket("meeting:created", fetchDashboard);
  useSocket("meeting:updated", fetchDashboard);
  useSocket("meeting:deleted", fetchDashboard);
  useSocket("followup:created", fetchDashboard);
  useSocket("attendance:updated", fetchDashboard);

  if (loading) {
    return <LoadingSpinner label="Loading your workspace..." />;
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm">
        {error || "Unable to load dashboard."}
      </div>
    );
  }

  const leads = data.leads || [];
  const tasks = data.tasks || [];
  const projects = data.projects || [];
  const meetings = data.meetings || [];
  const attendance = data.attendanceSummary || {};

  const activeTasks = tasks.filter((t) => t.status !== "COMPLETED");
  const activeProjects = projects.filter((p) => p.status !== "COMPLETED");
  const upcomingMeetings = meetings.filter(
    (m) => new Date(m.meeting_date) >= new Date() && m.status !== "CANCELLED"
  );

  // Estimate absent days so far this month based on IST day-of-month
  const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const dayOfMonth = nowIST.getUTCDate();
  const absentDays = Math.max(0, dayOfMonth - Number(attendance.total_recorded_days || 0));

  return (
    <div>
      <PageHeader
        title="My Dashboard"
        subtitle="Track your assigned leads, pending tasks, projects, and attendance."
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="My Leads"
          value={leads.length}
          subtitle={`${leads.filter((l) => l.lead_status === "CONVERTED").length} converted`}
          badgeText="Open Leads"
          icon={FiUsers}
          color="blue"
          to="/user/leads"
        />
        <StatCard
          title="Pending Tasks"
          value={activeTasks.length}
          subtitle={`${tasks.filter((t) => t.status === "COMPLETED").length} completed`}
          badgeText="Open Tasks"
          icon={FiCheckCircle}
          color="emerald"
          to="/user/tasks"
        />
        <StatCard
          title="Active Projects"
          value={activeProjects.length}
          subtitle={`${projects.length} total assigned`}
          badgeText="Open Projects"
          icon={FiBriefcase}
          color="indigo"
          to="/user/projects"
        />
        <StatCard
          title="Upcoming Meetings"
          value={upcomingMeetings.length}
          subtitle={`${meetings.length} total scheduled`}
          badgeText="Open Meetings"
          icon={FiCalendar}
          color="amber"
          to="/user/meetings"
        />
      </div>

      {/* Recent Leads & Pending Tasks (Uniform Height + Scrollable Records) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[340px] lg:h-[360px] flex flex-col">
          <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100 shrink-0">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recent Assigned Leads</h2>
              <p className="text-xs text-slate-400">Scroll to view assigned leads</p>
            </div>
            <Link to="/user/leads" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          {leads.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState title="No leads assigned yet" />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide divide-y divide-slate-100">
              {leads.slice(0, 12).map((lead) => (
                <div key={lead.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 font-bold text-sm flex items-center justify-center shrink-0">
                      {lead.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{lead.name}</p>
                      <p className="text-xs text-slate-500 truncate">{lead.company || "—"}</p>
                    </div>
                  </div>
                  <Badge>{lead.lead_status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[340px] lg:h-[360px] flex flex-col">
          <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100 shrink-0">
            <div>
              <h2 className="text-base font-bold text-slate-800">Pending Tasks</h2>
              <p className="text-xs text-slate-400">Scroll to view active tasks</p>
            </div>
            <Link to="/user/tasks" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          {activeTasks.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState title="No pending tasks" description="You're all caught up!" />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide space-y-2.5">
              {activeTasks.slice(0, 12).map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-200 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2">
                    <p className="text-sm font-semibold text-slate-800">{task.title}</p>
                    <Badge>{task.priority}</Badge>
                  </div>
                  <div className="flex items-center justify-between mt-2.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <FiClock size={13} /> Due {formatDate(task.due_date)}
                    </span>
                    <Badge>{task.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Attendance Summary */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <FiCalendar className="text-blue-600" /> Monthly Attendance Summary
          </h2>
          <Link to="/user/attendance" className="text-xs font-semibold text-blue-600 hover:underline">
            Mark / View Logs
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-700 uppercase">Present</p>
            <p className="text-2xl font-bold text-emerald-800 mt-1">{attendance.present || 0}</p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-xs font-semibold text-amber-700 uppercase">Late</p>
            <p className="text-2xl font-bold text-amber-800 mt-1">{attendance.late || 0}</p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200">
            <p className="text-xs font-semibold text-indigo-700 uppercase">Half Day</p>
            <p className="text-2xl font-bold text-indigo-800 mt-1">{attendance.half_day || 0}</p>
          </div>
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
            <p className="text-xs font-semibold text-rose-700 uppercase">Absent (Est.)</p>
            <p className="text-2xl font-bold text-rose-800 mt-1">{absentDays}</p>
          </div>
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 col-span-2 sm:col-span-1">
            <p className="text-xs font-semibold text-blue-700 uppercase">Total Logs</p>
            <p className="text-2xl font-bold text-blue-800 mt-1">{attendance.total_recorded_days || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
