import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";


const MyFollowUps = () => {

  const [followups,setFollowUps] = useState([]);

const fetchFollowUps = async () => {
    try {
      const res = await api.get("/user/followups");
      setFollowUps(res.data);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load follow-ups");
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  return (
  <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* HEADER */}
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
        My Follow Ups
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Follow up entries made by you.
      </p>
    </div>

    {/* ================= MOBILE VIEW (CARDS) ================= */}
    <div className="grid grid-cols-1 gap-4 md:hidden pb-8">
      {followups.map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-xl shadow-md p-4 border border-gray-200"
        >
          <div className="flex items-center mb-2">
            <span className="text-xs text-gray-500">Lead ID : &nbsp;</span>
            <span className="text-xs"> {item.lead_id}</span>
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            {item.lead_name}
          </h3>

          <p className="text-sm text-gray-500 mb-2">
            {item.company}
          </p>

          <div className="flex flex-wrap gap-2 text-xs mb-3">
            <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700">
              {item.followup_type}
            </span>
            <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700">
              Follow: {new Date(item.followup_date).toLocaleDateString()}
            </span>
            <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
              Next: {new Date(item.next_followup_date).toLocaleDateString()}
            </span>
          </div>

          <p className="text-sm text-gray-700 line-clamp-3">
            {item.notes}
          </p>
        </div>
      ))}

      {followups.length === 0 && (
        <div className="text-center text-gray-500 py-10">
          No follow-ups available
        </div>
      )}
    </div>

    {/* ================= DESKTOP VIEW (TABLE) ================= */}
    <div className="hidden md:block bg-white rounded-2xl shadow-lg border border-gray-200 overflow-x-auto">

      <table className="w-full text-sm border-collapse">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="px-4 py-3 text-left">Lead ID</th>
            <th className="px-4 py-3 text-left">Lead Name</th>
            <th className="px-4 py-3 text-left">Company</th>
            <th className="px-4 py-3 text-left">Follow Up Type</th>
            <th className="px-4 py-3 text-left">Follow Up Date</th>
            <th className="px-4 py-3 text-left">Next Follow Up</th>
            <th className="px-4 py-3 text-left">Notes</th>
          </tr>
        </thead>

        <tbody>
          {followups.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50 border-t border-gray-300">
              <td className="px-4 py-3">{item.lead_id}</td>
              <td className="px-4 py-3 font-medium">{item.lead_name}</td>
              <td className="px-4 py-3">{item.company}</td>
              <td className="px-4 py-3">{item.followup_type}</td>
              <td className="px-4 py-3">
                {new Date(item.followup_date).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                {new Date(item.next_followup_date).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 max-w-[300px] truncate">
                {item.notes}
              </td>
            </tr>
          ))}

          {followups.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center py-6 text-gray-500">
                No follow-ups available
              </td>
            </tr>
          )}
        </tbody>
      </table>

    </div>

  </div>
);

};

export default MyFollowUps;
