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
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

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
        <table className='w-full rounded-2xl'>
            <thead className=''>
                <tr className=''>
                    <th className='border border-gray-300 p-2 '>ID</th>
                    <th className='border border-gray-300 p-2 '>Name</th>
                    <th className='border border-gray-300 p-2 '>Lead Id</th>
                    <th className='border border-gray-300 p-2 '>Phone</th>
                    {/* <th className='border border-gray-300 p-2 '>Call Type</th> */}
                    <th className='border border-gray-300 p-2 '>Status</th>
                    <th className='border border-gray-300 p-2 '>Notes</th>
                    <th className='border border-gray-300 p-2 '>Call Time</th>
                </tr>
            </thead>
            <tbody>
              {
                callHistory.map((item) => (
                  <tr>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.id}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.contact_name}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.lead_id}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.phone}</td>
                    {/* <td className='border border-gray-300 text-center bg-gray-100 capitalize'>{item.call_type}</td> */}
<td
  className={`border border-gray-300 rounded-2xl text-center
    ${
      item.status === "completed"
        ? "bg-green-100 text-green-700 "
        : item.status === "no_answer"
        ? "bg-yellow-100 text-yellow-700 "
        : item.status === "busy"
        ? "bg-orange-100 text-orange-700"
        : item.status === "failed"
        ? "bg-red-100 text-red-700"
        : "bg-gray-100 text-gray-600"
    }`}
>
  {item.status}
</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{item.notes}</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>{formatCallDateTime(item.call_time)}</td>
                </tr>
                ))
                }
            </tbody>
        </table>
    </div>


    </div>
  )
}

export default MyCallHistory
