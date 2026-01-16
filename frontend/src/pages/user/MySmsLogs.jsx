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
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

    {/* HEADER */}
    <div className="mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
        Sms History
      </h1>
      <p className="text-sm sm:text-base text-gray-500 mt-1">
        Sms logs of users or leads messaged and their discussion.
      </p>
    </div>

    <div>
        <table className='w-full rounded-2xl'>
            <thead className=''>
                <tr className=''>
                    <th className='border border-gray-300 p-2 '>ID</th>
                    <th className='border border-gray-300 p-2 '>Lead Name</th>
                    <th className='border border-gray-300 p-2 '>Phone</th>
                    <th className='border border-gray-300 p-2 '>Message</th>
                    <th className='border border-gray-300 p-2 '>Twilio SID</th>
                    <th className='border border-gray-300 p-2 '>Status</th>
                    <th className='border border-gray-300 p-2 '>Time</th>
                </tr>
            </thead>
            <tbody>
              {
                smsHistory.map((item) => (
                  <tr>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.id}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.lead_name}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.phone}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.message}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.twilio_sid}</td>
                    <td className='border border-gray-300 text-center bg-gray-100 capitalize'>{item.status}</td>
                    <td className='border border-gray-300 text-center bg-gray-100 capitalize'>{formatSmsDateTime(item.created_at)}</td>
     </tr>
                ))
                }
            </tbody>
        </table>
    </div>


    </div>
  )
}

export default MySmsLogs
