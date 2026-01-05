import React from 'react'

const MyCallHistory = () => {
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
                    <th className='border border-gray-300 p-2 '>Lead ID</th>
                    <th className='border border-gray-300 p-2 '>Phone</th>
                    <th className='border border-gray-300 p-2 '>Call Status</th>
                    <th className='border border-gray-300 p-2 '>Call Start</th>
                    <th className='border border-gray-300 p-2 '>Call End</th>
                    <th className='border border-gray-300 p-2 '>Duration</th>
                    <th className='border border-gray-300 p-2 '>Notes</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td className='border border-gray-300 text-center bg-gray-100'>1</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>9913098634</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>Picked</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>12:00</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>12:03</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>3 min 12 sec</td>
                    <td className='border border-gray-300 text-center bg-gray-100'>Discussed about project details.</td>
                </tr>
            </tbody>
        </table>
    </div>


    </div>
  )
}

export default MyCallHistory
