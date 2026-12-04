<<<<<<< HEAD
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

      {/* Recent Leads & Pending Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800">Recent Assigned Leads</h2>
            <Link to="/user/leads" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          {leads.length === 0 ? (
            <EmptyState title="No leads assigned yet" />
          ) : (
            <div className="divide-y divide-slate-100">
              {leads.slice(0, 5).map((lead) => (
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

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800">Pending Tasks</h2>
            <Link to="/user/tasks" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          {activeTasks.length === 0 ? (
            <EmptyState title="No pending tasks" description="You're all caught up!" />
          ) : (
            <div className="space-y-3">
              {activeTasks.slice(0, 4).map((task) => (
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
=======
import React, { useState, useEffect } from "react";
import { FiUsers, FiTrendingUp, FiClock, FiActivity, FiBriefcase, FiCheckCircle, FiCalendar, FiExternalLink } from "react-icons/fi";
import { Link } from "react-router-dom";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";

const UserDashboard = () => {
  const [stats, setStats] = useState({
    totalLeads: 0,
    activeTasks: 0,
    runningProjects: 0,
    upcomingMeetings: 0,
    pendingFollowups: 0
  });
  const [recentLeads, setRecentLeads] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({
    present: 0,
    late: 0,
    half_day: 0,
    overtime: 0,
    total_recorded_days: 0,
    absent: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leadsRes, tasksRes, projectsRes, meetingsRes, followupsRes, summaryRes] = await Promise.all([
        api.get("/user/leads").catch(err => ({ data: [] })),
        api.get("/user/tasks").catch(err => ({ data: [] })),
        api.get("/user/projects").catch(err => ({ data: [] })),
        api.get("/user/meetings").catch(err => ({ data: [] })),
        api.get("/user/followups").catch(err => ({ data: [] })),
        api.get("/attendance/my-summary").catch(err => ({ data: { total_recorded_days: 0, present: 0, late: 0, half_day: 0, overtime: 0 } }))
      ]);

      const leads = leadsRes.data || [];
      const tasks = tasksRes.data || [];
      const projects = projectsRes.data || [];
      const meetings = meetingsRes.data || [];
      const followups = followupsRes.data || [];

      setStats({
        totalLeads: leads.length,
        activeTasks: tasks.filter(t => t.status !== "COMPLETED").length,
        runningProjects: projects.filter(p => p.status !== "COMPLETED").length,
        upcomingMeetings: meetings.filter(m => new Date(m.meeting_date) >= new Date()).length,
        pendingFollowups: followups.length // Or filter by date if needed
      });

      setRecentLeads(leads.slice(0, 4));
      setRecentTasks(tasks.filter(t => t.status !== "COMPLETED").slice(0, 4));

      const summary = summaryRes.data;
      // Calculate absent days based on IST
      const today = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000));
      const dayOfMonth = today.getUTCDate();
      summary.absent = Math.max(0, dayOfMonth - summary.total_recorded_days);
      setAttendanceSummary(summary);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("lead:created", fetchData);
  useSocket("lead:updated", fetchData);
  useSocket("lead:assigned", fetchData);

  useSocket("task:created", fetchData);
  useSocket("task:updated", fetchData);
  useSocket("task:deleted", fetchData);

  useSocket("project:created", fetchData);
  useSocket("project:updated", fetchData);
  // useSocket("project:assigned", fetchData); // If implemented

  useSocket("meeting:created", fetchData);
  useSocket("meeting:updated", fetchData);
  useSocket("meeting:deleted", fetchData);

  useSocket("followup:created", fetchData);
  useSocket("attendance:updated", fetchData);

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <Link to={link || "#"} className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
          <h2 className="text-3xl font-bold text-slate-800">{value}</h2>
        </div>
        <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600 group-hover:bg-${color}-100 transition-colors`}>
          <Icon size={24} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        View Details <FiExternalLink size={10} />
      </div>
    </Link>
  );

  return (
    <div className="w-full h-full animate-fadeIn pb-10 px-4 sm:px-6 lg:px-8 py-6">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">User Dashboard</h1>
        <p className="text-slate-500 mt-1 font-medium">Welcome back! Manage your leads and tasks efficiently.</p>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="My Leads" value={stats.totalLeads} icon={FiUsers} color="blue" link="/user/leads" />
        <StatCard title="Active Tasks" value={stats.activeTasks} icon={FiCheckCircle} color="emerald" link="/user/tasks" />
        <StatCard title="Working Projects" value={stats.runningProjects} icon={FiBriefcase} color="indigo" link="/user/projects" />
        <StatCard title="Meetings" value={stats.upcomingMeetings} icon={FiCalendar} color="amber" link="/user/meetings" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* RECENT LEADS */}
        <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Recent Leads</h2>
            <Link to="/user/leads" className="text-blue-600 text-sm font-bold hover:underline">View All</Link>
          </div>
          <div className="overflow-hidden">
            <div className="space-y-4">
              {recentLeads.length > 0 ? recentLeads.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-700">{item.name}</div>
                      <div className="text-xs text-slate-400">{item.company}</div>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${item.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                    {item.lead_status}
                  </span>
                </div>
              )) : (
                <p className="text-center text-slate-400 py-10 italic">No leads found.</p>
              )}
            </div>
          </div>
        </div>

        {/* ACTIVE TASKS */}
        <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Active Tasks</h2>
            <Link to="/user/tasks" className="text-blue-600 text-sm font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {recentTasks.length > 0 ? recentTasks.map((task) => (
              <div key={task.id} className="p-4 rounded-xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{task.title}</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${task.priority === 'HIGH' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                    {task.priority}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <FiClock /> {new Date(task.due_date).toLocaleDateString()}
                  </div>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    {task.status}
                  </span>
                </div>
              </div>
            )) : (
              <p className="text-center text-slate-400 py-10 italic">No active tasks.</p>
            )}
          </div>
        </div>
      </div>

      {/* ATTENDANCE SUMMARY */}
      <div className="mt-8 glass-card p-6 rounded-2xl border border-white/50 shadow-lg">
        <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <FiCalendar className="text-blue-600" /> Monthly Attendance Summary
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-emerald-600 text-[10px] font-bold uppercase mb-1">Present</p>
            <h3 className="text-2xl font-bold text-emerald-700">{attendanceSummary.present}</h3>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
            <p className="text-amber-600 text-[10px] font-bold uppercase mb-1">Late</p>
            <h3 className="text-2xl font-bold text-amber-700">{attendanceSummary.late}</h3>
          </div>
          <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
            <p className="text-orange-600 text-[10px] font-bold uppercase mb-1">Half Day</p>
            <h3 className="text-2xl font-bold text-orange-700">{attendanceSummary.half_day}</h3>
          </div>
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-100">
            <p className="text-rose-600 text-[10px] font-bold uppercase mb-1">Absent</p>
            <h3 className="text-2xl font-bold text-rose-700">{attendanceSummary.absent}</h3>
          </div>
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-blue-600 text-[10px] font-bold uppercase mb-1">Total Logs</p>
            <h3 className="text-2xl font-bold text-blue-700">{attendanceSummary.total_recorded_days}</h3>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
