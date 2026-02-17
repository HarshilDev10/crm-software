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
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
