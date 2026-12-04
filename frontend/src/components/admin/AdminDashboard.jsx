<<<<<<< HEAD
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
=======
import React, { useState, useEffect } from "react";
import { FiUsers, FiTrendingUp, FiDollarSign, FiBarChart2, FiAlertTriangle, FiClock, FiActivity, FiBriefcase, FiCheckCircle } from "react-icons/fi";
import { Link } from "react-router-dom";
import api from "../../utils/RoutingApi";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Line
} from "recharts";
import useSocket from "../../hooks/useSocket";

const Dashboard = () => {
  const [leadsToday, setLeadsToday] = useState(0);
  const [leadsThisMonth, setLeadsThisMonth] = useState(0);
  const [convertedLeads, setConvertedLeads] = useState(0);
  const [lostLeads, setLostLeads] = useState(0);
  const [pendingLeads, setPendingLeads] = useState(0);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalDepartments, setTotalDepartments] = useState(0);
  const [totalDesignations, setTotalDesignations] = useState(0);
  const [recentLeads, setRecentLeads] = useState([]);
  const [leadsLastWeek, setLeadsLastWeek] = useState(0);
  const [leadsConvertedLastWeek, setLeadsConvertedLastWeek] = useState(0);
  const [lostLeadsLastWeek, setLostLeadsLastWeek] = useState(0);

  const [leadsTodayData, setLeadsTodayData] = useState([]);
  const [leadsTodayModal, setLeadsTodayModal] = useState(false);

  const [leadsConvertedData, setLeadsConvertedData] = useState([]);
  const [leadsConvertedModal, setLeadsConvertedModal] = useState(false);

  const [leadsLostData, setLeadsLostData] = useState([]);
  const [leadsLostModal, setLeadsLostModal] = useState(false);

  // TASK STATS
  const [totalTasks, setTotalTasks] = useState(0);
  const [todoTasks, setTodoTasks] = useState(0);
  const [inProgressTasks, setInProgressTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [overdueTasks, setOverdueTasks] = useState(0);
  const [monthlyTaskData, setMonthlyTaskData] = useState([]);

  // Fetch logic helpers
  const fetchData = async (url, setter) => {
    try {
      const res = await api.get(url);
      setter(res.data.total !== undefined ? res.data.total : res.data);
    }
    catch (err) { console.error(`Error fetching ${url}:`, err); }
  };
  const fetchSpecific = async (url, setter, key) => {
    try { const res = await api.get(url); setter(res.data[key]); }
    catch (err) { console.error(`Error fetching ${url}:`, err); }
  }

  const fetchLeadsStats = () => {
    fetchData('/leads/today', (data) => setLeadsToday(data));
    fetchData('/leads/converted', (data) => setConvertedLeads(data));
    fetchData('/leads/lost', (data) => setLostLeads(data));
    fetchData('/leads/pending', (data) => setPendingLeads(data));
    fetchData('/leads/total', (data) => setTotalLeads(data));
    fetchData('/departments/total', (data) => setTotalDepartments(data));
    fetchData('/designations/sumup/total', (data) => setTotalDesignations(data));
    fetchData('/leads/percentage', (data) => setLeadsLastWeek(data));
    fetchData('/leads/monthly/total', (data) => setLeadsThisMonth(data));
    fetchData('/leads/converted_percentage', (data) => setLeadsConvertedLastWeek(data));
    fetchData('/leads/lost_percentage', (data) => setLostLeadsLastWeek(data));
    fetchData('/leads/recent', setRecentLeads);
  };

  const fetchTasksStats = () => {
    fetchSpecific('/tasks/total', setTotalTasks, 'total');
    fetchSpecific('/tasks/todo', setTodoTasks, 'total');
    fetchSpecific('/tasks/in_progress', setInProgressTasks, 'in_progress');
    fetchSpecific('/tasks/completed', setCompletedTasks, 'completed');
    fetchSpecific('/tasks/overdues', setOverdueTasks, 'overdue');
    fetchData('/monthly/stats', setMonthlyTaskData);
  };

  useEffect(() => {
    fetchLeadsStats();
    fetchTasksStats();
  }, []);

  // ✅ Real-time Socket Updates
  useSocket("lead:created", fetchLeadsStats);
  useSocket("lead:updated", fetchLeadsStats);
  useSocket("lead:deleted", fetchLeadsStats);
  useSocket("lead:assigned", fetchLeadsStats);

  useSocket("task:created", fetchTasksStats);
  useSocket("task:updated", fetchTasksStats);
  useSocket("task:deleted", fetchTasksStats);

  // Modal Handlers
  const openModal = async (url, setData, setModal) => {
    try { const res = await api.get(url); setData(res.data); setModal(true); }
    catch (err) { console.error(err); }
  };

  // Percentages relative to total
  const calculateRate = (current, total) => total === 0 ? 0 : (current / total) * 100;

  const convertedRate = calculateRate(convertedLeads, totalLeads).toFixed(1);
  const lostRate = calculateRate(lostLeads, totalLeads).toFixed(1);
  const pendingRate = calculateRate(pendingLeads, totalLeads).toFixed(1);

  // Charts
  const barData = [
    { name: "To Do", tasks: totalTasks - completedTasks - inProgressTasks },
    { name: "In Progress", tasks: inProgressTasks },
    { name: "Completed", tasks: completedTasks },
    { name: "Overdue", tasks: overdueTasks },
  ];

  const pieData = [
    { name: "Converted", value: convertedLeads },
    { name: "Lost", value: lostLeads },
    { name: "Pending", value: pendingLeads },
  ].filter(d => d.value > 0);

  const BAR_COLORS = ["#cbd5e1", "#2563eb", "#4f46e5", "#0F172A"]; // Slate 300 (ToDo), Blue 600 (InProgress), Indigo 600 (Completed), Sidebar Dark (Overdue)

  // Name-based color mapping for professional branding
  const getLeadColor = (name) => {
    const colorMap = {
      "Converted": "#4f46e5",  // Indigo 600
      "Lost": "#94a3b8",       // Slate 400
      "Pending": "#2563eb"     // Blue 600
    };
    return colorMap[name] || "#4f46e5";
  };

  // Custom Tooltip for professional look with dynamic coloring
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-xl shadow-2xl border border-slate-50 min-w-[120px]">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-50 pb-1">{label}</p>
          {payload.map((item, index) => (
            <div key={index} className="flex justify-between items-center gap-4 py-1">
              <span className="text-xs font-bold uppercase tracking-tight" style={{ color: item.color || item.fill || '#64748b' }}>
                {item.name}:
              </span>
              <span className="text-xs font-black text-slate-800">{item.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const StatCard = ({ title, value, percentage, icon: Icon, color, onClick, reverseTrend, subtitle, trendText, noPercent }) => {
    const accentColors = {
      blue: 'border-blue-500',
      emerald: 'border-emerald-500',
      rose: 'border-rose-500',
      amber: 'border-amber-500',
    };

    const iconColors = {
      blue: 'bg-blue-50 text-blue-600',
      emerald: 'bg-emerald-50 text-emerald-600',
      rose: 'bg-rose-50 text-rose-600',
      amber: 'bg-amber-50 text-amber-600',
    };

    const trendColors = {
      emerald: "bg-gradient-to-r from-emerald-100 to-emerald-50 text-emerald-700",
      rose: "bg-gradient-to-r from-rose-100 to-rose-50 text-rose-700",
      amber: "bg-gradient-to-r from-amber-100 to-amber-50 text-amber-700",
      blue: "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-700",
    };

    const getTrendClass = () => {
      if (color === 'amber') return trendColors.amber;
      if (color === 'blue') return trendColors.blue;
      return (percentage >= 0 && !reverseTrend) || (percentage < 0 && reverseTrend)
        ? trendColors.emerald
        : trendColors.rose;
    };

    return (
      <div
        className={`bg-white p-6 rounded-2xl border-l-4 ${accentColors[color] || 'border-slate-300'} shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer h-full flex flex-col justify-between group relative overflow-hidden`}
        onClick={onClick}
      >
        <div className="flex justify-between items-start mb-2 relative z-10">
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{title}</p>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">{value}</h2>
            {subtitle && (
              <p className="text-[11px] text-slate-500 font-medium mt-1 leading-tight opacity-70 italic">{subtitle}</p>
            )}
          </div>
          <div className={`w-12 h-12 rounded-full ${iconColors[color] || 'bg-slate-50 text-slate-600'} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-inner`}>
            <Icon size={20} />
          </div>
        </div>

        {percentage !== undefined && percentage !== null && (
          <div className="flex items-center gap-2 relative z-10">
            <div className={`flex items-center gap-0.5 px-2 py-2 rounded-md text-[10px] font-bold ${getTrendClass()}`}>
              {percentage}{!noPercent && "%"}
              <span className="text-[10px] text-slate-400 font-medium ml-1">{trendText || "vs last week"}</span>
            </div>
          </div>
        )}

        {/* Decorative element */}
        <div className={`absolute -right-4 -bottom-4 w-24 h-24 ${iconColors[color]?.split(' ')[0] || 'bg-slate-50'} rounded-full opacity-10 group-hover:scale-150 transition-transform duration-700`}></div>
      </div>
    );
  };

  return (
    <div className="w-full h-full animate-fadeIn pb-10">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Dashboard</h1>
        <p className="text-slate-500 mt-1 font-medium">Welcome back! Here's your comprehensive CRM overview.</p>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Leads Gathered"
          value={totalLeads}
          percentage={leadsThisMonth}
          noPercent={true}
          trendText="leads this month"
          icon={FiUsers}
          color="blue"
          subtitle="Total lead count"
          onClick={() => window.location.href = '/admin/leads'}
        />
        <StatCard
          title="Converted"
          value={convertedLeads}
          percentage={convertedRate}
          trendText="of total leads"
          icon={FiTrendingUp}
          color="emerald"
          subtitle="Successfully closed"
          onClick={() => openModal("/leads/data/converted", setLeadsConvertedData, setLeadsConvertedModal)}
        />
        <StatCard
          title="Lost"
          value={lostLeads}
          percentage={lostRate}
          trendText="of total leads"
          icon={FiAlertTriangle}
          color="rose"
          subtitle="Needs attention"
          reverseTrend={true}
          onClick={() => openModal("/leads/data/lost", setLeadsLostData, setLeadsLostModal)}
        />
        <StatCard
          title="Pending Actions"
          value={pendingLeads}
          percentage={pendingRate}
          trendText="of total leads"
          icon={FiClock}
          color="amber"
          subtitle="Awaiting follow-up"
          onClick={() => openModal("/leads/data/today", setLeadsTodayData, setLeadsTodayModal)}
        />
      </div>

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* TASK FORECAST */}
        <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Task Overview</h2>
              <p className="text-xs text-slate-500 font-medium">Distribution across stages</p>
            </div>
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><FiBarChart2 /></div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} barCategoryGap="25%">
              <defs>
                <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.7} />
                </linearGradient>
                <linearGradient id="colorIndigo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.7} />
                </linearGradient>
                <linearGradient id="colorSlate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0.6} />
                </linearGradient>
                <linearGradient id="colorDark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F172A" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#334155" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
              <Tooltip
                cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                content={<CustomTooltip />}
              />
              <Bar dataKey="tasks" radius={[8, 8, 0, 0]} barSize={40}>
                {barData.map((entry, index) => {
                  const gradientMap = ["url(#colorSlate)", "url(#colorBlue)", "url(#colorIndigo)", "url(#colorDark)"];
                  const colorMap = ["#94a3b8", "#2563eb", "#4f46e5", "#0F172A"];
                  return <Cell key={`cell-${index}`} fill={gradientMap[index]} color={colorMap[index]} />;
                })}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
<<<<<<< HEAD
      </div>

      {/* Second Row: Lead Breakdown Pie + Recent Activities + Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leads Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 mb-1">Leads Breakdown</h2>
          <p className="text-xs text-slate-500 mb-4">Converted vs Lost vs Pending</p>

          {leadBreakdownData.length === 0 ? (
            <EmptyState title="No leads yet" description="Lead status distribution will show here." />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={leadBreakdownData}
                  innerRadius={55}
                  outerRadius={85}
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
          )}
        </div>

        {/* Recent Leads Table */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">Recent Leads</h2>
            <button
              type="button"
              onClick={() => navigate("/admin/leads")}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          {(summary.recentLeads || []).length === 0 ? (
            <EmptyState title="No leads yet" />
          ) : (
            <div className="divide-y divide-slate-100">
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

        {/* Recent Activities Feed */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 mb-4">Recent Activities</h2>

          {(summary.recentActivities || []).length === 0 ? (
            <EmptyState title="No recent activities" />
          ) : (
            <div className="space-y-3">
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
=======

        {/* LEADS STATUS PIE */}
        <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Leads Breakdown</h2>
              <p className="text-xs text-slate-500 font-medium">Lead conversion metrics</p>
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><FiUsers /></div>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={10}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1500}
                >
                  {pieData.map((entry) => {
                    const color = getLeadColor(entry.name);
                    return <Cell key={`cell-${entry.name}`} fill={color} color={color} strokeWidth={0} />;
                  })}
                </Pie>
                <Tooltip
                  content={<CustomTooltip />}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  formatter={(value) => <span className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.1em]">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* PERFORMANCE CHART */}
      <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Monthly Performance</h2>
            <p className="text-xs text-slate-500 font-medium">Task creation vs completion trends</p>
          </div>
          <div className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider">Analytics</div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={monthlyTaskData.map(d => ({ ...d, completionRate: d.created ? ((d.completed / d.created) * 100).toFixed(0) : 0 }))} barGap={4}>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              content={<CustomTooltip />}
            />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} formatter={(value) => <span className="text-xs font-bold text-slate-600 uppercase">{value}</span>} />
            <Bar dataKey="created" name="Created" fill="url(#colorSlate)" radius={[4, 4, 0, 0]} barSize={12} color="#cbd5e1" />
            <Bar dataKey="in_progress" name="In Progress" fill="url(#colorBlue)" radius={[4, 4, 0, 0]} barSize={12} color="#2563eb" />
            <Bar dataKey="completed" name="Completed" fill="url(#colorIndigo)" radius={[4, 4, 0, 0]} barSize={12} color="#4f46e5" />
            <Bar dataKey="overdue" name="Overdue" fill="url(#colorDark)" radius={[4, 4, 0, 0]} barSize={12} color="#0F172A" />
            <Line type="monotone" dataKey="completionRate" name="Rate %" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* BOTTOM SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RECENT LEADS TABLE */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/50 shadow-lg">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Recent Leads</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs font-bold text-slate-500 border-b border-slate-100">
                  <th className="pb-3 pl-2">Name</th>
                  <th className="pb-3 text-center">Status</th>
                  <th className="pb-3 text-center">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentLeads.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 pl-2">
                      <div className="font-bold text-slate-700">{item.name}</div>
                      <div className="text-xs text-slate-400">{item.company}</div>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider
                                 ${item.lead_status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' :
                          item.lead_status === 'LOST' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'}
                              `}>{item.lead_status}</span>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider
                                 ${item.priority === 'URGENT' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}
                              `}>{item.priority}</span>
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
<<<<<<< HEAD
        )}
      </Modal>
=======
        </div>

        {/* SUMMARY CARDS */}
        <div className="space-y-4">
          <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg cursor-pointer hover:shadow-xl transition-all" onClick={() => window.location.href = '/admin/leads'}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><FiUsers size={24} /></div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800">{totalLeads}</h3>
                <p className="text-slate-500 text-sm font-medium">Total Leads</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg cursor-pointer hover:shadow-xl transition-all" onClick={() => window.location.href = '/admin/departments'}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><FiBriefcase size={24} /></div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800">{totalDepartments}</h3>
                <p className="text-slate-500 text-sm font-medium">Departments</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg cursor-pointer hover:shadow-xl transition-all" onClick={() => window.location.href = '/admin/designations'}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><FiCheckCircle size={24} /></div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800">{totalDesignations}</h3>
                <p className="text-slate-500 text-sm font-medium">Designations</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODALS REUSED LOGIC */}
      {(leadsTodayModal || leadsConvertedModal || leadsLostModal) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden m-4 animate-scaleUp">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">
                {leadsTodayModal ? "Today's Leads" : leadsConvertedModal ? "Converted Leads" : "Lost Leads"}
              </h3>
              <button onClick={() => { setLeadsTodayModal(false); setLeadsConvertedModal(false); setLeadsLostModal(false); }} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-rose-100 hover:text-rose-600 transition-colors">✖</button>
            </div>
            <div className="p-0 overflow-y-auto max-h-[70vh]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm text-xs font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Company</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Assigned To</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {(leadsTodayModal ? leadsTodayData : leadsConvertedModal ? leadsConvertedData : leadsLostData).map((lead, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold">{lead.name}</td>
                      <td className="p-4">{lead.company}</td>
                      <td className="p-4">
                        <div className="text-xs">{lead.email}</div>
                        <div className="text-xs text-slate-400">{lead.phone}</div>
                      </td>
                      <td className="p-4">{lead.assigned_to || <span className="text-slate-300 italic">Unassigned</span>}</td>
                    </tr>
                  ))}
                  {(leadsTodayModal ? leadsTodayData : leadsConvertedModal ? leadsConvertedData : leadsLostData).length === 0 && (
                    <tr><td colSpan="4" className="p-8 text-center text-slate-400 italic">No data available</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    </div>
  );
};

<<<<<<< HEAD
export default AdminDashboard;
=======
export default Dashboard;
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
