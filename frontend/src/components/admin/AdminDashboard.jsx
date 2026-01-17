import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import { FiUsers, FiTrendingUp, FiDollarSign, FiBarChart2, FiAlertTriangle, FiClock } from "react-icons/fi";
import BadgeMax from "../ui/BadgeMax";
import { Link } from "react-router-dom";
import api from "../../utils/RoutingApi";
import { StatsSkeleton, ListItemSkeleton, InlineLoader } from "../common/Skeleton";
import ErrorState from "../common/ErrorState";


const Dashboard = () => {
  const [leadsToday,setLeadsToday] = useState(0);
  const [convertedLeads,setConvertedLeads] = useState(0);
  const [lostLeads,setLostLeads] = useState(0);
  const [pendingLeads,setPendingLeads] = useState(0);
  const [totalLeads,setTotalLeads] = useState(0);
  const [totalDepartments,setTotalDepartments] = useState(0);
  const [totalDesignations,setTotalDesignations] = useState(0);
  const [recentLeads,setRecentLeads] = useState([]);
  const [leadsLastWeek,setLeadsLastWeek] = useState(0);
  const [leadsConvertedLastWeek,setLeadsConvertedLastWeek] = useState(0);
  const [lostLeadsLastWeek,setLostLeadsLastWeek] = useState(0);

  const [leadsTodayData,setleadsTodayData] = useState([]);

  const [leadsTodayModal,setLeadsTodayModal] = useState(false);

  const [leadsConvertedData,setleadsConvertedData] = useState([]);

  const [leadsConvertedModal,setLeadsConvertedModal] = useState(false);

  const [leadsLostData,setleadsLostData] = useState([]);

  const [leadsLostModal,setLeadsLostModal] = useState(false);
  const [followupModal,setFollowupModal] = useState(false);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleFollowUps = useCallback(() => {
    setFollowupModal(true);
  }, []);

  const handleLeadsToday = useCallback(async () => {
    try {
      const response = await api.get("/leads/data/today");
      setleadsTodayData(response.data);
      setLeadsTodayModal(true);
    } catch (err) {
      console.error("Failed to load today's leads", err);
    }
  }, []);

  const handleConvertedLeads = useCallback(async () => {
    try {
      const response = await api.get("/leads/data/converted");
      setleadsConvertedData(response.data);
      setLeadsConvertedModal(true);
    } catch (err) {
      console.error("Failed to load converted leads", err);
    }
  }, []);

  const handleLostLeads = useCallback(async () => {
    try {
      const response = await api.get("/leads/data/lost");
      setleadsLostData(response.data);
      setLeadsLostModal(true);
    } catch (err) {
      console.error("Failed to load lost leads", err);
    }
  }, []);


  // Memoized percentage calculations
  const growthPercentage = useMemo(() => {
    return leadsLastWeek === 0 
      ? (leadsToday > 0 ? 100 : 0)
      : ((leadsToday - leadsLastWeek) / leadsLastWeek) * 100;
  }, [leadsToday, leadsLastWeek]);

  const growthFormatted = useMemo(() => growthPercentage.toFixed(1), [growthPercentage]);
  
  const convertedPercentage = useMemo(() => {
    return leadsConvertedLastWeek === 0 
      ? (convertedLeads > 0 ? 100 : 0) 
      : ((convertedLeads - leadsConvertedLastWeek) / leadsConvertedLastWeek) * 100;
  }, [convertedLeads, leadsConvertedLastWeek]);

  const convertedFormatted = useMemo(() => convertedPercentage.toFixed(1), [convertedPercentage]);

  const lostGrowth = useMemo(() => {
    return lostLeadsLastWeek === 0
      ? (lostLeads > 0 ? 100 : 0)
      : ((lostLeads - lostLeadsLastWeek) / lostLeadsLastWeek) * 100;
  }, [lostLeads, lostLeadsLastWeek]);

  const lostGrowthFormatted = useMemo(() => lostGrowth.toFixed(1), [lostGrowth]);

  const fetchLostLastWeek = async () => {
  try {
    const res = await api.get("/leads/lost_percentage");
    setLostLeadsLastWeek(res.data.total);
  } catch (err) {
    console.log("Error fetching lost last week", err);
  }
};

  const fetchConvertedLastWeek = async () => {
  try {
    const res = await api.get("/leads/converted_percentage");
    setLeadsConvertedLastWeek(res.data.total);
  } catch (err) {
    console.log("Error fetching converted last week", err);
  }
};

  const fetchRecentLeads = async () => {
    try{
      const response = await api.get('/leads/recent')
      setRecentLeads(response.data)
    }catch(err){
      console.log(err)
    }
  }

  const fetchLeadsToday = async () => {
    try{
      const response = await api.get('/leads/today')
      setLeadsToday(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  const fetchLeadsLastWeek = async () => {
    try{
      const response = await api.get('/leads/percentage')
      setLeadsLastWeek(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  const fetchConvertedLeads = async () => {
    try{
      const response = await api.get('/leads/converted')
      setConvertedLeads(response.data.total)
    }catch(error){
      console.log(error)
    }
  }

  const fetchLostLeads = async () => {
    try{
      const response = await api.get('/leads/lost')
      setLostLeads(response.data.total)
    }catch(error){
      console.log(error)
    }
    
  }

  const fetchPendingLeads = async () => {
    try{
      const response = await api.get('/leads/pending')
      setPendingLeads(response.data.total)
    }catch(error){
      console.log(error)
    }
    
  }

  const fetchTotalLeads = async() => {
    try{
      const response = await api.get('/leads/total')
      setTotalLeads(response.data.total)
    }catch (err){
      console.log(err)
    }
  }

  const fetchTotalDepartments = async () => {
    try{
      const response = await api.get('/departments/total')
      setTotalDepartments(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  const fetchTotalDesignations = async () => {
    try{
      const response = await api.get('/designations/sumup/total')
      setTotalDesignations(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        await Promise.all([
          fetchLeadsToday(),
          fetchConvertedLeads(),
          fetchLostLeads(),
          fetchPendingLeads(),
          fetchTotalLeads(),
          fetchTotalDepartments(),
          fetchTotalDesignations(),
          fetchRecentLeads(),
          fetchLeadsLastWeek(),
          fetchConvertedLastWeek(),
          fetchLostLastWeek()
        ]);
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Failed to load dashboard data. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    
    loadDashboardData();
  }, [])

  return (
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* PAGE TITLE */}
    <div className="mb-6">
      <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-800">
        Dashboard
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Welcome back! Here's your CRM overview.
      </p>
    </div>

    {/* ================= TOP STATS CARDS ================= */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

      {/* LEADS TODAY */}
     
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center card-hover animate-fade-in">
        <div>
          <p className="text-gray-500 text-sm text-left">Leads Today</p>
          <button 
            onClick={handleLeadsToday} 
            className="hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            aria-label="View leads today details"
          >
            <h2 className="text-3xl font-bold text-gray-900 text-left">{leadsToday}</h2>
          </button>
          <p className={`text-xs mt-1 font-medium ${growthPercentage >= 0 ? "text-green-600" : "text-red-600"}`}>
            {growthPercentage >= 0 ? "↑" : "↓"} {Math.abs(growthFormatted)}% vs last week
          </p>
        </div>
        <div className="p-3 bg-blue-50 rounded-xl">
          <FiUsers size={26} className="text-blue-600" />
        </div>
      </div>

      {/* CONVERTED */}
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center card-hover animate-fade-in" style={{ animationDelay: '100ms' }}>
        <div>
          <p className="text-gray-500 text-sm text-left">Converted</p>
          <button 
            onClick={handleConvertedLeads} 
            className="hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 rounded"
            aria-label="View converted leads details"
          >
            <h2 className="text-3xl font-bold text-gray-900 text-left">{convertedLeads}</h2>
          </button>
          <p className={`text-xs mt-1 font-medium ${convertedPercentage >= 0 ? "text-green-600" : "text-red-600"}`}>
            {convertedPercentage >= 0 ? "↑" : "↓"} {Math.abs(convertedFormatted)}% vs last week
          </p>
        </div>
        <div className="p-3 bg-purple-50 rounded-xl">
          <FiTrendingUp size={26} className="text-purple-600" />
        </div>
      </div>

      {/* LOST */}
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center card-hover animate-fade-in" style={{ animationDelay: '200ms' }}>
        <div>
          <p className="text-gray-500 text-sm text-left">Lost</p>
          <button 
            onClick={handleLostLeads} 
            className="hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
            aria-label="View lost leads details"
          >
            <h2 className="text-3xl font-bold text-gray-900 text-left">{lostLeads}</h2>
          </button>
          <p className={`text-xs mt-1 font-medium ${lostGrowth >= 0 ? "text-red-600" : "text-green-600"}`}>
            {lostGrowth >= 0 ? "↑" : "↓"} {Math.abs(lostGrowthFormatted)}% vs last week
          </p>
        </div>
        <div className="p-3 bg-red-50 rounded-xl">
          <FiAlertTriangle size={26} className="text-red-600" />
        </div>
      </div>

      {/* PENDING */}
      <div className="p-7 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center card-hover animate-fade-in" style={{ animationDelay: '300ms' }}>
        <div>
          <p className="text-gray-500 text-sm text-left">Pending Follow-ups</p>
          <button 
            onClick={handleFollowUps} 
            className="hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-500 rounded"
            aria-label="View pending follow-ups details"
          >
            <h2 className="text-3xl font-bold text-gray-900 text-left">{pendingLeads}</h2>
          </button>
        </div>
        <div className="p-3 bg-yellow-50 rounded-xl">
          <FiClock size={26} className="text-yellow-600" />
        </div>
      </div>
    </div>

    {/* ================= BOTTOM SECTION ================= */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* RECENT LEADS */}
      <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
          Recent Leads
        </h2>

        <div className="space-y-3">
          {recentLeads.length === 0 ? (
            <p className="text-center text-gray-500 py-6">No recent leads</p>
          ) : (
          recentLeads.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3"
            >
              <div>
                <p className="font-semibold text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-500">{item.email}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1 text-xs rounded-full font-medium
                  ${
                    item.lead_status === "CONVERTED"
                      ? "bg-green-100 text-green-700"
                      : item.lead_status === "LOST"
                      ? "bg-red-100 text-red-700"
                      : item.lead_status === "IN_PROGRESS"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-blue-100 text-blue-700"
                  }`}>
                  {item.lead_status}
                </span>

                <span className={`px-3 py-1 text-xs rounded-full font-medium
                  ${
                    item.priority === "URGENT"
                      ? "bg-red-200 text-red-800"
                      : item.priority === "HIGH"
                      ? "bg-red-100 text-red-700"
                      : item.priority === "MEDIUM"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                  }`}>
                  {item.priority}
                </span>
              </div>
            </div>
          ))
          )}
        </div>
      </div>

      {/* SIDE STATS */}
      <div className="space-y-4">
        <div className="p-5 bg-white rounded-2xl shadow-lg border border-gray-100">
          <Link to={'/admin/leads'}>
          <h2 className="text-3xl font-bold text-blue-600">{totalLeads}</h2>
          </Link>
          <p className="text-gray-600 font-medium">Total Leads</p>
        </div>

        <div className="p-5 bg-white rounded-2xl shadow-lg border border-gray-100">
          <Link to={'/admin/departments'}>
          <h2 className="text-3xl font-bold text-purple-600">{totalDepartments}</h2>
          </Link>
          <p className="text-gray-600 font-medium">Departments</p>
        </div>

        <div className="p-5 bg-white rounded-2xl shadow-lg border border-gray-100">
          <Link to={'/admin/designations'}>
          <h2 className="text-3xl font-bold text-green-600">{totalDesignations}</h2>
          </Link>
          <p className="text-gray-600 font-medium">Designations</p>
        </div>
      </div>

    </div>

    {leadsTodayModal && (
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 modal-backdrop animate-fade-in p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLeadsTodayModal(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="leads-today-modal-title"
      >
        <div className="
          bg-white
          rounded-2xl
          shadow-xl
          border border-gray-200
          relative
          w-[95vw] sm:w-[90vw] lg:w-[80vw] xl:w-[70vw]
          max-h-[90vh]
          flex flex-col
          modal-content animate-scale-in
        ">

          {/* CLOSE */}
          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:text-gray-900 hover:bg-gray-100 rounded-lg p-1 
              transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 z-10"
            onClick={() => setLeadsTodayModal(false)}
            aria-label="Close modal"
          >
            ✖
          </button>
          {leadsTodayData.length === 0 ? (
  <p className="text-center text-gray-500 py-6 w-180">
    No leads today
  </p>
) : (
<div className="hidden md:block overflow-x-auto overflow-y-auto max-h-[65vh]">
  <table className="min-w-[900px] w-full text-sm">

            <thead>
              <tr>
                <th className="border px-6 py-3 border-gray-200 whitespace-nowrap">
ID</th>
                <th className="border px-6 py-3 border-gray-200 whitespace-nowrap">
Name</th>
                <th className="border px-6 py-3 border-gray-200 whitespace-nowrap">
Company</th>
                <th className="border px-6 py-3 border-gray-200 whitespace-nowrap">
Email</th>
                <th className="border px-6 py-3 border-gray-200 whitespace-nowrap">
Phone</th>
                <th className="border px-6 py-3 border-gray-200 whitespace-nowrap">
Assigned To</th>
              </tr>
              </thead>
              <tbody>

          {
            leadsTodayData.map((item) => (
          <tr key={item.id}>
            <td className="border px-3 py-2 text-center border-gray-200 whitespace-nowrap">
{item.id}</td>
            <td className="border px-3 py-2 text-center border-gray-200 whitespace-nowrap">
{item.name}</td>
            <td className="border px-3 py-2 text-center border-gray-200 whitespace-nowrap">
{item.company}</td>
            <td className="border px-3 py-2 text-center border-gray-200 whitespace-nowrap">
{item.email}</td>
            <td className="border px-3 py-2 text-center border-gray-200 whitespace-nowrap">
{item.phone}</td>
            <td className="border px-3 py-2 text-center border-gray-200 whitespace-nowrap">
{item.assigned_to}</td>
          </tr>    
              
            ))
          }
          </tbody>
          </table>
          </div>)}

          

              <div>

          </div>
<div className="space-y-3 md:hidden overflow-y-auto max-h-[65vh]">
  {leadsTodayData.map(item => (
    <div key={item.id} className="border border-gray-200 rounded-xl p-4 shadow-md">
      <p className="font-semibold">{item.name}</p>
      <p className="text-sm text-gray-500">{item.company}</p>

      <div className="mt-2 text-sm">
        <p><b>Email:</b> {item.email}</p>
        <p><b>Phone:</b> {item.phone}</p>
        <p><b>Assigned:</b> {item.assigned_to || "—"}</p>
      </div>
    </div>
  ))}
</div>

        </div>
        
        
        
      </div>
    )}

    

    {leadsConvertedModal && (
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 modal-backdrop animate-fade-in p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLeadsConvertedModal(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="converted-leads-modal-title"
      >
        {/* MODAL */}
        <div className="
          bg-white
          rounded-2xl
          shadow-xl
          border border-gray-200
          relative
          w-[95vw] sm:w-[90vw] lg:w-[80vw] xl:w-[70vw]
          max-h-[90vh]
          p-4 sm:p-6
          flex flex-col
          modal-content animate-scale-in
        ">

          {/* CLOSE */}
          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:text-gray-900 hover:bg-gray-100 rounded-lg p-1 
              transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 z-10"
            onClick={() => setLeadsConvertedModal(false)}
            aria-label="Close modal"
          >
            ✖
          </button>

      {/* EMPTY STATE */}
      {leadsConvertedData.length === 0 ? (
        <p className="text-center text-gray-500 py-10">
          No converted leads!
        </p>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto overflow-y-auto max-h-[65vh] rounded-lg border border-gray-200">
            <table className="min-w-[900px] w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["ID","Name","Company","Email","Phone","Assigned To"].map(h => (
                    <th
                      key={h}
                      className="border px-4 py-2 border-gray-200 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leadsConvertedData.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="border px-3 py-2 text-center">{item.id}</td>
                    <td className="border px-3 py-2">{item.name}</td>
                    <td className="border px-3 py-2">{item.company}</td>
                    <td className="border px-3 py-2">{item.email}</td>
                    <td className="border px-3 py-2">{item.phone}</td>
                    <td className="border px-3 py-2 text-center">
                      {item.assigned_to || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden space-y-3 overflow-y-auto max-h-[65vh]">
            {leadsConvertedData.map(item => (
              <div
                key={item.id}
                className="border rounded-xl p-4 shadow-sm"
              >
                <p className="font-semibold text-gray-800">
                  {item.name}
                </p>
                <p className="text-sm text-gray-500">
                  {item.company}
                </p>

                <div className="mt-2 text-sm space-y-1">
                  <p><b>Email:</b> {item.email}</p>
                  <p><b>Phone:</b> {item.phone}</p>
                  <p><b>Assigned:</b> {item.assigned_to || "—"}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  </div>
)}

    {leadsLostModal && (
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 modal-backdrop animate-fade-in p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLeadsLostModal(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lost-leads-modal-title"
      >
        {/* MODAL */}
        <div
          className="
            bg-white
            rounded-2xl
            shadow-xl
            border border-gray-200
            relative
            w-[95vw] sm:w-[90vw] lg:w-[80vw] xl:w-[70vw]
            max-h-[90vh]
            p-4 sm:p-6
            flex flex-col
            modal-content animate-scale-in
          "
        >
          {/* CLOSE */}
          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:text-gray-900 hover:bg-gray-100 rounded-lg p-1 
              transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 z-10"
            onClick={() => setLeadsLostModal(false)}
            aria-label="Close modal"
          >
            ✖
          </button>

      {/* EMPTY STATE */}
      {leadsLostData.length === 0 ? (
        <p className="text-center text-gray-500 py-10">
          🎉 Congratulations! No leads lost yet.
        </p>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto overflow-y-auto max-h-[65vh] rounded-lg border border-gray-200">
            <table className="min-w-[900px] w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["ID", "Name", "Company", "Email", "Phone", "Assigned To"].map(
                    (h) => (
                      <th
                        key={h}
                        className="border px-4 py-2 border-gray-200 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {leadsLostData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="border px-3 py-2 text-center">{item.id}</td>
                    <td className="border px-3 py-2">{item.name}</td>
                    <td className="border px-3 py-2">{item.company}</td>
                    <td className="border px-3 py-2">{item.email}</td>
                    <td className="border px-3 py-2">{item.phone}</td>
                    <td className="border px-3 py-2 text-center">
                      {item.assigned_to || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden space-y-3 overflow-y-auto max-h-[65vh]">
            {leadsLostData.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 shadow-md"
              >
                <p className="font-semibold text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-500">{item.company}</p>

                <div className="mt-2 text-sm space-y-1">
                  <p>
                    <b>Email:</b> {item.email}
                  </p>
                  <p>
                    <b>Phone:</b> {item.phone}
                  </p>
                  <p>
                    <b>Assigned:</b> {item.assigned_to || "—"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  </div>
)}



    {followupModal && (
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 modal-backdrop animate-fade-in p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) setFollowupModal(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="followup-modal-title"
      >
        <div className="bg-white p-6 rounded-2xl w-full max-w-[420px] shadow-xl border border-gray-200 relative modal-content animate-scale-in">

          {/* CLOSE */}
          <button
            className="absolute top-3 right-3 text-gray-600 text-lg hover:text-gray-900 hover:bg-gray-100 rounded-lg p-1 
              transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
            onClick={() => setFollowupModal(false)}
            aria-label="Close modal"
          >
            ✖
          </button>

        </div>
      </div>
    )}

  </div>
);


};

export default Dashboard;
