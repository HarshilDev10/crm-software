import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FiUser, FiMail, FiPhone, FiBriefcase, FiAward, FiUsers, FiCalendar } from "react-icons/fi";
import api from "../../utils/RoutingApi";

const MyProfile = () => {
  const [users, setUsers] = useState(null);
  const { id } = useParams();

  const fetchUsers = async () => {
    try {
      const response = await api.get(`/user/profile`,{withCredentials:true});
      setUsers(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

  useEffect(() => {
    fetchUsers();
  }, [id]);

  if (!users) return <div className="p-10">Loading...</div>;

  return (
    <div className="px-10 w-full bg-gray-50 ">
      
      {/* PAGE TITLE */}

      {/* MAIN CARD */}
      <div className="bg-white w-full rounded-2xl p-10 shadow-md">

        {/* TOP SECTION WITH ICON + NAME */}
        <div className="flex items-center gap-6 mb-10">
          <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center shadow-md ">
            <FiUser className="text-blue-600" size={40} />
          </div>

          <div>
            <h2 className="text-3xl font-bold text-gray-900">{users.name}</h2>
            <p className="text-gray-600 mt-1">User ID: {users.id}</p>
          </div>
        </div>

        {/* SECTION TITLE */}
        <h3 className="text-xl font-semibold text-gray-800 mb-4 pb-2">
          Personal Information
        </h3>

        {/* GRID DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* EMAIL */}
          <div className="p-5 shadow-md rounded-lg bg-gray-50 flex items-start gap-3">
            <FiMail size={24} className="text-blue-600 mt-1" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-base font-semibold">{users.email}</p>
            </div>
          </div>

          {/* GENDER */}
          <div className="p-5 shadow-md rounded-lg bg-gray-50 flex items-start gap-3">
            <FiUsers size={24} className="text-purple-600 mt-1" />
            <div>
              <p className="text-xs text-gray-500">Gender</p>
              <p className="text-base font-semibold capitalize">{users.gender}</p>
            </div>
          </div>

          {/* DEPARTMENT */}
          <div className="p-5 shadow-md rounded-lg bg-gray-50 flex items-start gap-3">
            <FiBriefcase size={24} className="text-green-600 mt-1" />
            <div>
              <p className="text-xs text-gray-500">Department</p>
              <p className="text-base font-semibold">
                {users.department || "Not Assigned"}
              </p>
            </div>
          </div>

          {/* DESIGNATION */}
          <div className="p-5 shadow-md rounded-lg bg-gray-50 flex items-start gap-3">
            <FiAward size={24} className="text-yellow-600 mt-1" />
            <div>
              <p className="text-xs text-gray-500">Designation</p>
              <p className="text-base font-semibold">
                {users.designation || "Not Assigned"}
              </p>
            </div>
          </div>

          {/* ROLE */}
          <div className="p-5 shadow-md rounded-lg bg-gray-50 flex items-start gap-3">
            <FiUser size={24} className="text-pink-600 mt-1" />
            <div>
              <p className="text-xs text-gray-500">Role</p>
              <p className="text-base font-semibold capitalize">{users.role}</p>
            </div>
          </div>

          {/* JOINED AT */}
          <div className="p-5 shadow-md rounded-lg bg-gray-50 flex items-start gap-3 ">
                        <FiCalendar size={24} className="text-cyan-700 mt-1" />
                        <div>
            <p className="text-xs text-gray-500">Joined At</p>
            <p className="text-base font-semibold">{formatDate(users.created_at)}</p>
                        </div>
          </div>

        </div>

        {/* ABOUT SECTION */}
        <div className="mt-10 p-6 bg-gray-50 shadow-md rounded-xl">
          <h3 className="text-xl font-semibold mb-2">About Me</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            This space can be used to display additional information about the user.
            You may later replace this with dynamic content from the backend.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;
