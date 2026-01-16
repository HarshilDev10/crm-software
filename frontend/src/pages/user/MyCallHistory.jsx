import React from 'react'
import { useState } from 'react';
import api from '../../utils/RoutingApi';
import { useEffect } from 'react';

const MyCallHistory = () => {
  const [callHistory,setCallHistory] = useState([]);

  const fetchCallHistory = async () => {
    const response = await api.get("/calls/history");
    setCallHistory(response.data)
  }

  const formatCallDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second:"2-digit",
    hour12: true
  }).replace(",", " - ");
};


  useEffect(()=>{
    fetchCallHistory();
  },[])

  return (
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 pb-20">

    {/* HEADER */}
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
        Call History
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Call logs of users or leads called and their discussion.
      </p>
    </div>

    <div>
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200 shadow-sm bg-white">
  <table className="w-full text-sm text-gray-700 border-collapse">
    {/* HEADER */}
    <thead className="bg-gray-50 sticky top-0 z-10">
      <tr className="text-center">
        <th className="px-4 py-3 font-semibold">ID</th>
        <th className="px-4 py-3 font-semibold">Name</th>
        <th className="px-4 py-3 font-semibold">Lead ID</th>
        <th className="px-4 py-3 font-semibold">Phone</th>
        <th className="px-4 py-3 font-semibold text-center">Status</th>
        <th className="px-4 py-3 font-semibold">Notes</th>
        <th className="px-4 py-3 font-semibold">Call Time</th>
      </tr>
    </thead>

    {/* BODY */}
    <tbody className="divide-y divide-gray-200 text-center">
      {callHistory.map((item) => (
        <tr
          key={item.id}
          className="odd:bg-white even:bg-gray-50 hover:bg-blue-50 transition-colors"
        >
          <td className="px-4 py-3 text-center font-medium">{item.id}</td>
          <td className="px-4 py-3">{item.contact_name}</td>
          <td className="px-4 py-3 text-center">{item.lead_id}</td>
          <td className="px-4 py-3">{item.phone}</td>

          {/* STATUS BADGE */}
          <td className="px-4 py-3 text-center">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize
                ${
                  item.status === "completed"
                    ? "bg-green-100 text-green-700"
                    : item.status === "no_answer"
                    ? "bg-yellow-100 text-yellow-700"
                    : item.status === "busy"
                    ? "bg-orange-100 text-orange-700"
                    : item.status === "failed"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
            >
              {item.status.replace("_", " ")}
            </span>
          </td>

          <td className="px-4 py-3 max-w-[240px] truncate">
            {item.notes || "-"}
          </td>

          <td className="px-4 py-3 whitespace-nowrap">
            {formatCallDateTime(item.call_time)}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

<div className="md:hidden grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {callHistory.map((item) => (
    <div
      key={item.id}
      className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-gray-800">
          {item.contact_name}
        </h3>

        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize
            ${
              item.status === "completed"
                ? "bg-green-100 text-green-700"
                : item.status === "no_answer"
                ? "bg-yellow-100 text-yellow-700"
                : item.status === "busy"
                ? "bg-orange-100 text-orange-700"
                : item.status === "failed"
                ? "bg-red-100 text-red-700"
                : "bg-gray-100 text-gray-600"
            }`}
        >
          {item.status.replace("_", " ")}
        </span>
      </div>

      {/* META INFO */}
      <div className="space-y-1 text-sm text-gray-600">
        <p>
          <span className="font-medium text-gray-500">Lead ID:</span>{" "}
          {item.lead_id}
        </p>

        <p>
          <span className="font-medium text-gray-500">Phone:</span>{" "}
          {item.phone}
        </p>

        <p className="line-clamp-2">
          <span className="font-medium text-gray-500">Notes:</span>{" "}
          {item.notes || "—"}
        </p>
      </div>

      {/* FOOTER */}
      <div className="mt-3 pt-3 border-t text-xs text-gray-500 flex justify-between">
        <span>Call Time</span>
        <span>{formatCallDateTime(item.call_time)}</span>
      </div>
    </div>
  ))}
</div>


    </div>


    </div>
  )
}

export default MyCallHistory
