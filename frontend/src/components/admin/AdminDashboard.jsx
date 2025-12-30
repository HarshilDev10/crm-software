import React from "react";
import { useState } from "react";
import axios from "axios";
import { useEffect } from "react";
import { FiUsers, FiTrendingUp, FiDollarSign, FiBarChart2, FiAlertTriangle, FiClock } from "react-icons/fi";
import BadgeMax from "../ui/BadgeMax";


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

  //Growth Percentage Logic
  const growthPercentage = leadsLastWeek === 0 
  ? (leadsToday > 0 ? 100 : 0)
  : ((leadsToday - leadsLastWeek) / leadsLastWeek) * 100;

  const growthFormatted = growthPercentage.toFixed(1);
  
  //Converted Leads Percentage
  const convertedPercentage = leadsConvertedLastWeek === 0 ? (convertedLeads > 0 ? 100 : 0) : ((convertedLeads - leadsConvertedLastWeek)/leadsConvertedLastWeek)*100;

  const convertedFormatted = convertedPercentage.toFixed(1)

  //Lost Leads Percentage
  const lostGrowth =
lostLeadsLastWeek === 0
    ? (lostLeads > 0 ? 100 : 0)
    : ((lostLeads - lostLeadsLastWeek) / lostLeadsLastWeek) * 100;

const lostGrowthFormatted = lostGrowth.toFixed(1);

  const fetchLostLastWeek = async () => {
  try {
    const res = await axios.get("http://localhost:5000/leads/lost_percentage");
    setLostLeadsLastWeek(res.data.total);
  } catch (err) {
    console.log("Error fetching lost last week", err);
  }
};

  const fetchConvertedLastWeek = async () => {
  try {
    const res = await axios.get("http://localhost:5000/leads/converted_percentage");
    setLeadsConvertedLastWeek(res.data.total);
  } catch (err) {
    console.log("Error fetching converted last week", err);
  }
};

  const fetchRecentLeads = async () => {
    try{
      const response = await axios.get('http://localhost:5000/leads/recent')
      setRecentLeads(response.data)
    }catch(err){
      console.log(err)
    }
  }

  const fetchLeadsToday = async () => {
    try{
      const response = await axios.get('http://localhost:5000/leads/today')
      setLeadsToday(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  const fetchLeadsLastWeek = async () => {
    try{
      const response = await axios.get('http://localhost:5000/leads/percentage')
      setLeadsLastWeek(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  const fetchConvertedLeads = async () => {
    try{
      const response = await axios.get('http://localhost:5000/leads/converted')
      setConvertedLeads(response.data.total)
    }catch(error){
      console.log(error)
    }
  }

  const fetchLostLeads = async () => {
    try{
      const response = await axios.get('http://localhost:5000/leads/lost')
      setLostLeads(response.data.total)
    }catch(error){
      console.log(error)
    }
    
  }

  const fetchPendingLeads = async () => {
    try{
      const response = await axios.get('http://localhost:5000/leads/pending')
      setPendingLeads(response.data.total)
    }catch(error){
      console.log(error)
    }
    
  }

  const fetchTotalLeads = async() => {
    try{
      const response = await  axios.get('http://localhost:5000/leads/total')
      setTotalLeads(response.data.total)
    }catch (err){
      console.log(err)
    }
  }

  const fetchTotalDepartments = async () => {
    try{
      const response = await axios.get('http://localhost:5000/departments/total')
      setTotalDepartments(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  const fetchTotalDesignations = async () => {
    try{
      const response = await axios.get('http://localhost:5000/designations/sumup/total')
      setTotalDesignations(response.data.total)
    }catch(err){
      console.log(err)
    }
  }

  useEffect(() => {
    fetchLeadsToday();
    fetchConvertedLeads();
    fetchLostLeads();
    fetchPendingLeads();
    fetchTotalLeads();
    fetchTotalDepartments();
    fetchTotalDesignations();
    fetchRecentLeads();
    fetchLeadsLastWeek();
    fetchConvertedLastWeek();
    fetchLostLastWeek();
  },[])

  return (
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* PAGE TITLE */}
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">
        Dashboard
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Welcome back! Here's your CRM overview.
      </p>
    </div>

    {/* ================= TOP STATS CARDS ================= */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

      {/* LEADS TODAY */}
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">Leads Today</p>
          <h2 className="text-3xl font-bold text-gray-900">{leadsToday}</h2>
          <p className={`text-xs mt-1 font-medium ${growthPercentage >= 0 ? "text-green-600" : "text-red-600"}`}>
            {growthPercentage >= 0 ? "↑" : "↓"} {Math.abs(growthFormatted)}% vs last week
          </p>
        </div>
        <div className="p-3 bg-blue-50 rounded-xl">
          <FiUsers size={26} className="text-blue-600" />
        </div>
      </div>

      {/* CONVERTED */}
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">Converted</p>
          <h2 className="text-3xl font-bold text-gray-900">{convertedLeads}</h2>
          <p className={`text-xs mt-1 font-medium ${convertedPercentage >= 0 ? "text-green-600" : "text-red-600"}`}>
            {convertedPercentage >= 0 ? "↑" : "↓"} {Math.abs(convertedFormatted)}% vs last week
          </p>
        </div>
        <div className="p-3 bg-purple-50 rounded-xl">
          <FiTrendingUp size={26} className="text-purple-600" />
        </div>
      </div>

      {/* LOST */}
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">Lost</p>
          <h2 className="text-3xl font-bold text-gray-900">{lostLeads}</h2>
          <p className={`text-xs mt-1 font-medium ${lostGrowth >= 0 ? "text-red-600" : "text-green-600"}`}>
            {lostGrowth >= 0 ? "↑" : "↓"} {Math.abs(lostGrowthFormatted)}% vs last week
          </p>
        </div>
        <div className="p-3 bg-red-50 rounded-xl">
          <FiAlertTriangle size={26} className="text-red-600" />
        </div>
      </div>

      {/* PENDING */}
      <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">Pending Follow-ups</p>
          <h2 className="text-3xl font-bold text-gray-900">{pendingLeads}</h2>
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
          {recentLeads.map((item) => (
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
          ))}
        </div>
      </div>

      {/* SIDE STATS */}
      <div className="space-y-4">
        <div className="p-5 bg-white rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-blue-600">{totalLeads}</h2>
          <p className="text-gray-600 font-medium">Total Leads</p>
        </div>

        <div className="p-5 bg-white rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-purple-600">{totalDepartments}</h2>
          <p className="text-gray-600 font-medium">Departments</p>
        </div>

        <div className="p-5 bg-white rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-green-600">{totalDesignations}</h2>
          <p className="text-gray-600 font-medium">Designations</p>
        </div>
      </div>

    </div>

  </div>
);


};

export default Dashboard;
