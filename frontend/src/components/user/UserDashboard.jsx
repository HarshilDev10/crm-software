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

  useEffect(() => {
    const handleLocalAttendanceUpdate = () => fetchDashboard();
    window.addEventListener("crm:attendance-updated", handleLocalAttendanceUpdate);
    return () => {
      window.removeEventListener("crm:attendance-updated", handleLocalAttendanceUpdate);
    };
  }, [fetchDashboard]);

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

  const attendanceMetrics = [
    { label: "Present", value: attendance.present || 0, dot: "bg-emerald-500" },
    { label: "Late", value: attendance.late || 0, dot: "bg-amber-500" },
    { label: "Half Day", value: attendance.half_day || 0, dot: "bg-indigo-500" },
    { label: "Absent (Est.)", value: absentDays, dot: "bg-rose-500" },
    { label: "Total Logs", value: attendance.total_recorded_days || 0, dot: "bg-blue-500" },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Track your assigned leads, tasks, projects, and attendance."
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="My Leads"
          value={leads.length}
          subtitle={`${leads.filter((l) => l.lead_status === "CONVERTED").length} converted`}
          badgeText="View all"
          icon={FiUsers}
          color="blue"
          to="/user/leads"
        />
        <StatCard
          title="Pending Tasks"
          value={activeTasks.length}
          subtitle={`${tasks.filter((t) => t.status === "COMPLETED").length} completed`}
          badgeText="View all"
          icon={FiCheckCircle}
          color="emerald"
          to="/user/tasks"
        />
        <StatCard
          title="Active Projects"
          value={activeProjects.length}
          subtitle={`${projects.length} assigned`}
          badgeText="View all"
          icon={FiBriefcase}
          color="indigo"
          to="/user/projects"
        />
        <StatCard
          title="Upcoming Meetings"
          value={upcomingMeetings.length}
          subtitle={`${meetings.length} scheduled`}
          badgeText="View all"
          icon={FiCalendar}
          color="amber"
          to="/user/meetings"
        />
      </div>

      {/* Recent Leads & Pending Tasks (Uniform Height + Scrollable Records) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs h-[340px] lg:h-[360px] flex flex-col">
          <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-800">Recent Leads</h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {leads.length}
              </span>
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
                    <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0 border border-blue-100">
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

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs h-[340px] lg:h-[360px] flex flex-col">
          <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-800">Pending Tasks</h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {activeTasks.length}
              </span>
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
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-blue-200 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-800 truncate">{task.title}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge>{task.priority}</Badge>
                      <Badge>{task.status}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                    <FiClock size={12} />
                    <span>Due {formatDate(task.due_date)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Attendance Summary */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <FiCalendar className="text-blue-600" size={17} /> Monthly Attendance Summary
          </h2>
          <Link to="/user/attendance" className="text-xs font-semibold text-blue-600 hover:underline">
            View Logs
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {attendanceMetrics.map((item, idx) => (
            <div
              key={item.label}
              className={`p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 ${
                idx === attendanceMetrics.length - 1 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-1.5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
