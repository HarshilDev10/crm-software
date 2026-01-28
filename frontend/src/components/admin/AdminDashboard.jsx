import React, { useState, useEffect } from "react";
import { FiUsers, FiTrendingUp, FiDollarSign, FiBarChart2, FiAlertTriangle, FiClock, FiActivity, FiBriefcase, FiCheckCircle } from "react-icons/fi";
import { Link } from "react-router-dom";
import api from "../../utils/RoutingApi";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Line
} from "recharts";

const Dashboard = () => {
  const [leadsToday, setLeadsToday] = useState(0);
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

  // Fetch logic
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

  useEffect(() => {
    fetchData('/leads/today', (data) => setLeadsToday(data));
    fetchData('/leads/converted', (data) => setConvertedLeads(data));
    fetchData('/leads/lost', (data) => setLostLeads(data));
    fetchData('/leads/pending', (data) => setPendingLeads(data));
    fetchData('/leads/total', (data) => setTotalLeads(data));
    fetchData('/departments/total', (data) => setTotalDepartments(data));
    fetchData('/designations/sumup/total', (data) => setTotalDesignations(data));
    fetchData('/leads/percentage', (data) => setLeadsLastWeek(data));
    fetchData('/leads/converted_percentage', (data) => setLeadsConvertedLastWeek(data));
    fetchData('/leads/lost_percentage', (data) => setLostLeadsLastWeek(data));
    fetchData('/leads/recent', setRecentLeads);

    fetchSpecific('/tasks/total', setTotalTasks, 'total');
    fetchSpecific('/tasks/todo', setTodoTasks, 'total');
    fetchSpecific('/tasks/in_progress', setInProgressTasks, 'in_progress');
    fetchSpecific('/tasks/completed', setCompletedTasks, 'completed');
    fetchSpecific('/tasks/overdues', setOverdueTasks, 'overdue');
    fetchData('/monthly/stats', setMonthlyTaskData);
  }, []);

  // Modal Handlers
  const openModal = async (url, setData, setModal) => {
    try { const res = await api.get(url); setData(res.data); setModal(true); }
    catch (err) { console.error(err); }
  };

  // Percentages
  const calculateGrowth = (current, last) => last === 0 ? (current > 0 ? 100 : 0) : ((current - last) / last) * 100;

  const growthPercentage = calculateGrowth(leadsToday, leadsLastWeek).toFixed(1);
  const convertedPercentage = calculateGrowth(convertedLeads, leadsConvertedLastWeek).toFixed(1);
  const lostGrowth = calculateGrowth(lostLeads, lostLeadsLastWeek).toFixed(1);

  // Charts
  const barData = [
    { name: "To Do", tasks: totalTasks - completedTasks - inProgressTasks },
    { name: "In Progress", tasks: inProgressTasks },
    { name: "Completed", tasks: completedTasks },
    { name: "Overdue", tasks: overdueTasks },
  ];

  const pieData = [
    { name: "To Do", value: totalTasks - completedTasks - inProgressTasks },
    { name: "In Progress", value: inProgressTasks },
    { name: "Completed", value: completedTasks },
    { name: "Overdue", value: overdueTasks },
  ].filter(d => d.value > 0);

  const COLORS = ["#3b82f6", "#facc15", "#22c55e", "#ef4444"];

  const StatCard = ({ title, value, percentage, icon: Icon, color, onClick, reverseTrend }) => (
    <div className="glass-card p-5 rounded-2xl border border-white/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer group" onClick={onClick}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
          <h2 className={`text-3xl font-bold text-slate-800`}>{value}</h2>
        </div>
        <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600 group-hover:bg-${color}-100 transition-colors`}>
          <Icon size={24} />
        </div>
      </div>
      {percentage && (
        <div className={`mt-3 text-xs font-bold px-2 py-1 rounded-lg w-fit flex items-center gap-1 ${(percentage >= 0 && !reverseTrend) || (percentage < 0 && reverseTrend) ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
          }`}>
          {percentage >= 0 ? "↑" : "↓"} {Math.abs(percentage)}% <span className="text-slate-400 font-normal ml-1">vs last week</span>
        </div>
      )}
    </div>
  );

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
          title="Leads Today"
          value={leadsToday}
          percentage={growthPercentage}
          icon={FiUsers}
          color="blue"
          onClick={() => openModal("/leads/data/today", setLeadsTodayData, setLeadsTodayModal)}
        />
        <StatCard
          title="Converted"
          value={convertedLeads}
          percentage={convertedPercentage}
          icon={FiTrendingUp}
          color="indigo"
          onClick={() => openModal("/leads/data/converted", setLeadsConvertedData, setLeadsConvertedModal)}
        />
        <StatCard
          title="Lost"
          value={lostLeads}
          percentage={lostGrowth}
          icon={FiAlertTriangle}
          color="rose"
          reverseTrend={true}
          onClick={() => openModal("/leads/data/lost", setLeadsLostData, setLeadsLostModal)}
        />
        <StatCard
          title="Pending Actions"
          value={pendingLeads}
          icon={FiClock}
          color="amber"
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
            <BarChart data={barData} barCategoryGap="20%">
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
              <Bar dataKey="tasks" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={40}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* TASK STATUS PIE */}
        <div className="glass-card p-6 rounded-2xl border border-white/50 shadow-lg flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Status Breakdown</h2>
              <p className="text-xs text-slate-500 font-medium">Task completion metrics</p>
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><FiActivity /></div>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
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
          <BarChart data={monthlyTaskData.map(d => ({ ...d, completionRate: d.created ? ((d.completed / d.created) * 100).toFixed(0) : 0 }))} barGap={8}>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
            <Bar dataKey="created" name="Created" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
            <Bar dataKey="completed" name="Completed" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
            <Line type="monotone" dataKey="completionRate" name="Rate %" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }} />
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
    </div>
  );
};

export default Dashboard;
