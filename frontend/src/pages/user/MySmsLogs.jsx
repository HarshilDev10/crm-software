import React from 'react'
import { useState } from 'react';
import api from '../../utils/RoutingApi';
import { useEffect } from 'react';

const MySmsLogs = () => {
  const [smsHistory,setSmsHistory] = useState([]);

  const fetchSmsHistory = async () => {
    const response = await api.get("/sms/history");
    setSmsHistory(response.data)
  }

  const formatSmsDateTime = (value) => {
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
    fetchSmsHistory();
  },[])

  return (
<div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 pb-24">

    {/* HEADER */}
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
        Sms History
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Sms logs of users or leads messaged and their discussion.
      </p>
    </div>

    {/* DESKTOP TABLE */}
<div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
  <table className="w-full text-sm text-gray-700 border-collapse">
    <thead className="bg-gray-50 sticky top-0">
      <tr className="text-center">
        <th className="px-4 py-3 font-semibold">ID</th>
        <th className="px-4 py-3 font-semibold">Lead Name</th>
        <th className="px-4 py-3 font-semibold">Phone</th>
        <th className="px-4 py-3 font-semibold">Message</th>
        <th className="px-4 py-3 font-semibold">Twilio SID</th>
        <th className="px-4 py-3 font-semibold text-center">Status</th>
        <th className="px-4 py-3 font-semibold">Time</th>
      </tr>
    </thead>

    <tbody className="divide-y divide-gray-200">
      {smsHistory.map((item) => (
        <tr
          key={item.id}
          className="odd:bg-white even:bg-gray-50 hover:bg-blue-50 transition"
        >
          <td className="px-4 py-3 text-center font-medium">{item.id}</td>
          <td className="px-4 py-3">{item.lead_name}</td>
          <td className="px-4 py-3">{item.phone}</td>

          <td className="px-4 py-3 max-w-[280px] truncate">
            {item.message}
          </td>

          <td className="px-4 py-3 text-xs text-gray-500">
            {item.twilio_sid}
          </td>

          <td className="px-4 py-3 text-center">
            <span
              className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold capitalize
                ${
                  item.status === "sent"
                    ? "bg-green-100 text-green-700"
                    : item.status === "queued"
                    ? "bg-yellow-100 text-yellow-700"
                    : item.status === "failed"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
            >
              {item.status}
            </span>
          </td>

          <td className="px-4 py-3 whitespace-nowrap">
            {formatSmsDateTime(item.created_at)}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
{/* MOBILE CARDS */}
<div className="md:hidden grid gap-4">
  {smsHistory.map((item) => (
    <div
      key={item.id}
      className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-gray-800">
          {item.lead_name}
        </h3>

        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize
            ${
              item.status === "sent"
                ? "bg-green-100 text-green-700"
                : item.status === "queued"
                ? "bg-yellow-100 text-yellow-700"
                : item.status === "failed"
                ? "bg-red-100 text-red-700"
                : "bg-gray-100 text-gray-600"
            }`}
        >
          {item.status}
        </span>
      </div>

      {/* DETAILS */}
      <div className="space-y-1 text-sm text-gray-600">
        <p>
          <span className="font-medium text-gray-500">Phone:</span>{" "}
          {item.phone}
        </p>

        <p className="line-clamp-3">
          <span className="font-medium text-gray-500">Message:</span>{" "}
          {item.message}
        </p>

        <p className="text-xs text-gray-500 break-all">
          <span className="font-medium">SID:</span> {item.twilio_sid}
        </p>
      </div>

      {/* FOOTER */}
      <div className="mt-3 pt-3 border-t text-xs text-gray-500 flex justify-between">
        <span>Sent at</span>
        <span>{formatSmsDateTime(item.created_at)}</span>
      </div>
    </div>
  ))}
</div>



    </div>
  )
}

export default MySmsLogs
