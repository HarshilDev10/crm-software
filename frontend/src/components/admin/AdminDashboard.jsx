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
  <div className="p-8 w-full bg-gray-50">

    {/* PAGE TITLE */}
    <div className="flex justify-between">
      <div>
    <h1 className="text-4xl font-bold text-gray-800 mb-1">Dashboard</h1>
    <p className="text-gray-500 mb-10">Welcome back! Here's your CRM overview.</p>
      </div>    
    </div>

    {/* TOP CARDS ROW */}
<div className="grid grid-cols-4 gap-6 mb-12">

  {/* LEADS TODAY */}
  <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition border border-gray-100 flex justify-between items-center">
    <div>
      <p className="text-gray-500 text-sm">Leads Today</p>
      <h2 className="text-4xl font-bold text-gray-900 leading-tight">
        {leadsToday}
      </h2>

      <p
        className={`text-xs font-medium mt-1 ${
          growthPercentage >= 0 ? "text-green-600" : "text-red-600"
        }`}
      >
        {growthPercentage >= 0 ? "↑" : "↓"}
        {Math.abs(growthFormatted)}% vs last week
      </p>
    </div>

    <div className="p-3 bg-blue-50 rounded-xl flex items-center justify-center self-center">
      <FiUsers size={28} className="text-blue-600" />
    </div>
  </div>

  {/* CONVERTED LEADS */}
  <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition border border-gray-100 flex justify-between items-center">
    <div>
      <p className="text-gray-500 text-sm">Converted</p>
      <h2 className="text-4xl font-bold text-gray-900 leading-tight">
        {convertedLeads}
      </h2>

      <p
        className={`text-xs font-medium mt-1 ${
          convertedPercentage >= 0 ? "text-green-600" : "text-red-600"
        }`}
      >
        {convertedPercentage >= 0 ? "↑" : "↓"}
        {Math.abs(convertedFormatted)}% vs last week
      </p>
    </div>

    <div className="p-3 bg-purple-50 rounded-xl flex items-center justify-center self-center">
      <FiTrendingUp size={28} className="text-purple-600" />
    </div>
  </div>

  {/* LOST LEADS */}
  <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition border border-gray-100 flex justify-between items-center">
    <div>
      <p className="text-gray-500 text-sm">Lost</p>
      <h2 className="text-4xl font-bold text-gray-900 leading-tight">
        {lostLeads}
      </h2>

      <p
        className={`text-xs font-medium mt-1 ${
          lostGrowth >= 0 ? "text-red-600" : "text-green-600"
        }`}
      >
        {lostGrowth >= 0 ? "↑" : "↓"}
        {Math.abs(lostGrowthFormatted)}% vs last week
      </p>
    </div>

    <div className="p-3 bg-red-50 rounded-xl flex items-center justify-center self-center">
      <FiAlertTriangle size={28} className="text-red-600" />
    </div>
  </div>

  {/* PENDING FOLLOW-UPS */}
  <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition border border-gray-100 flex justify-between items-center">
    <div>
      <p className="text-gray-500 text-sm">Pending Follow-ups</p>
      <h2 className="text-4xl font-bold text-gray-900 leading-tight">
        {pendingLeads}
      </h2>
    </div>

    <div className="p-3 bg-yellow-50 rounded-xl flex items-center justify-center self-center">
      <FiClock size={28} className="text-yellow-600" />
    </div>
  </div>

</div>



    {/* BOTTOM SECTION */}
    <div className="grid grid-cols-3 gap-8">

      {/* RECENT LEADS LIST */}
      <div className="col-span-2 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Recent Leads</h2>

        <div className="space-y-4">
          {recentLeads.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-gray-50 hover:bg-gray-100 transition rounded-xl border border-gray-200 flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-500">{item.email}</p>
              </div>

              <div className="flex gap-2">

  {/* STATUS BADGE */}
  <span
    className={`px-3 py-1 text-xs rounded-full font-medium 
      ${
        item.lead_status === "CONVERTED"
          ? "bg-green-100 text-green-700"
          : item.lead_status === "LOST"
          ? "bg-red-100 text-red-700"
          : item.lead_status === "IN_PROGRESS"
          ? "bg-yellow-100 text-yellow-700"
          : "bg-blue-100 text-blue-700" // Default
      }
    `}
  >
    {item.lead_status}
  </span>

  {/* PRIORITY BADGE */}
  <span
    className={`px-3 py-1 text-xs rounded-full font-medium 
      ${
        item.priority === "URGENT"
          ? "bg-red-200 text-red-800 blink"
          : item.priority === "HIGH"
          ? "bg-red-100 text-red-700"
          : item.priority === "MEDIUM"
          ? "bg-yellow-100 text-yellow-700"
          : item.priority === "LOW"
          ? "bg-green-200 text-green-700"
          : "bg-blue-100 text-blue-700"
      }
    `}
  >
    {item.priority}
  </span>

</div>

            </div>
          ))}
        </div>
      </div>

      {/* SIDE STATS */}
      <div className="space-y-6">

        <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-blue-600">{totalLeads}</h2>
          <p className="text-gray-600 font-medium">Total Leads</p>
        </div>

        <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-purple-600">{totalDepartments}</h2>
          <p className="text-gray-600 font-medium">Departments</p>
        </div>

        <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-bold text-green-600">{totalDesignations}</h2>
          <p className="text-gray-600 font-medium">Designations</p>
        </div>

      </div>
    </div>

  </div>
);

};

export default Dashboard;
