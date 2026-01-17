import React, { useEffect, useState } from "react";
import { FiUser, FiMail, FiPhone, FiBriefcase, FiAward, FiUsers, FiCalendar } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import ProfileItem from "../../utils/ProfileItem";

const MyProfile = () => {
  const [users, setUsers] = useState(null);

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
  }, []);

  if (!users) return <div className="p-10">Loading...</div>;

  return (
<div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 pb-24">
  {/* MAIN CARD */}
  <div className="bg-white w-full max-w-5xl mx-auto rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8">

    {/* PROFILE HEADER */}
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-8">
      <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
        <FiUser className="text-blue-600" size={36} />
      </div>

      <div className="min-w-0">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
          {users?.name || "—"}
        </h2>
        <p className="text-sm text-gray-500">
          User ID: {users?.id || "—"}
        </p>
      </div>
    </div>

    {/* DETAILS GRID */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

      <ProfileItem
        icon={<FiMail className="text-blue-600" />}
        label="Email"
        value={users?.email}
      />

      <ProfileItem
        icon={<FiUsers className="text-purple-600" />}
        label="Gender"
        value={users?.gender}
        capitalize
      />

      <ProfileItem
        icon={<FiBriefcase className="text-green-600" />}
        label="Department"
        value={users?.department}
      />

      <ProfileItem
        icon={<FiAward className="text-yellow-600" />}
        label="Designation"
        value={users?.designation}
      />

      <ProfileItem
        icon={<FiUser className="text-pink-600" />}
        label="Role"
        value={users?.role}
        capitalize
      />

      <ProfileItem
        icon={<FiCalendar className="text-cyan-700" />}
        label="Joined On"
        value={users?.created_at ? formatDate(users.created_at) : "—"}
      />

    </div>
  </div>
</div>

  );
};

export default MyProfile;
