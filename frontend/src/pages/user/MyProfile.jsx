import React, { useEffect, useState } from "react";
import {
  FiUser,
  FiMail,
  FiUsers,
  FiBriefcase,
  FiAward,
  FiCalendar,
  FiCheckCircle,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";

const MyProfile = () => {
  const [user, setUser] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/user/profile", {
        withCredentials: true,
      });
      setUser(res.data);
    } catch (err) {
      console.log("Profile Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (!user) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-400 font-bold animate-pulse">
          Loading Profile...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 px-6 py-10">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">

          {/* Banner */}
          <div className="h-28 bg-gradient-to-r from-blue-600 to-indigo-600"></div>

          {/* Profile Photo */}
          <div className="flex justify-center -mt-14">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-lg">
              {(() => {
                let imageUrl = null;
                if (user.image) {
                  try {
                    const parsed = JSON.parse(user.image);
                    imageUrl = parsed.url;
                  } catch (e) {
                    imageUrl = user.image.startsWith('http') ? user.image : `${import.meta.env.VITE_BACKEND_URL}${user.image}`;
                  }
                }
                return imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                    <FiUser size={40} className="text-slate-500" />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* User Info */}
          <div className="text-center px-6 py-6">
            <h2 className="text-xl font-bold text-slate-800">
              {user.name}
            </h2>

            <p className="text-sm text-slate-500 font-semibold">
              {user.designation_name || "Employee"}
            </p>

            <span className="mt-3 inline-flex items-center gap-2 text-xs font-bold px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full">
              <FiCheckCircle /> Active Account
            </span>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-8">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Personal Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Email */}
            <DetailCard
              icon={<FiMail />}
              label="Email"
              value={user.email}
            />

            {/* Department */}
            <DetailCard
              icon={<FiBriefcase />}
              label="Department"
              value={user.department_name || "—"}
            />

            {/* Designation */}
            <DetailCard
              icon={<FiAward />}
              label="Designation"
              value={user.designation_name || "—"}
            />

            {/* Gender */}
            <DetailCard
              icon={<FiUsers />}
              label="Gender"
              value={user.gender}
            />

            {/* Joining */}
            <DetailCard
              icon={<FiCalendar />}
              label="Joined On"
              value={formatDate(user.created_at)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const DetailCard = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50">
    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100 text-blue-600">
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-500 uppercase">
        {label}
      </p>
      <p className="text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  </div>
);

export default MyProfile;
