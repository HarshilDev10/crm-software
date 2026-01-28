import React, { useEffect, useState } from "react";
import { FiUser, FiMail, FiUsers, FiBriefcase, FiAward, FiCalendar, FiShield, FiSmartphone, FiCheckCircle, FiMapPin } from "react-icons/fi";
import { RiShieldUserLine, RiSuitcaseLine } from "react-icons/ri";
import api from "../../utils/RoutingApi";
import ProfileItem from "../../utils/ProfileItem";

const MyProfile = () => {
  const [users, setUsers] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await api.get(`/user/profile`, { withCredentials: true });
      setUsers(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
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

  if (!users) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 font-bold animate-pulse uppercase tracking-[0.2em] text-[10px]">Loading Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full animate-fadeIn px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* PAGE HEADER */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-wide">
            PROFILE
          </h1>
          <p className="text-slate-500 mt-1 font-bold text-xs uppercase tracking-widest">Personal Information & Account Status</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN: IDENTITY CARD */}
        <div className="lg:col-span-1 space-y-8">
          <div className="glass-card rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden animate-scaleUp">
            <div className="h-32 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 relative">
              <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]"></div>
              <div className="absolute top-4 right-6 text-white/30"><RiShieldUserLine size={48} /></div>
            </div>
            <div className="px-8 pb-10 text-center">
              <div className="relative inline-block -mt-16 mb-6">
                <div className="w-32 h-32 rounded-[2.5rem] bg-white p-1.5 shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500">
                  <div className="w-full h-full rounded-[2rem] bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-600 border border-slate-100">
                    <FiUser size={64} />
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 border-4 border-white rounded-2xl flex items-center justify-center text-white shadow-lg">
                  <FiCheckCircle size={18} />
                </div>
              </div>

              <h2 className="text-2xl font-black text-slate-800 leading-tight mb-1">{users?.name}</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">{users?.designation || "Team Member"}</p>

              <div className="flex flex-wrap justify-center gap-2">
                <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100">ID: {users?.id}</span>
                <span className="px-4 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-100 italic">{users?.role}</span>
              </div>
            </div>
          </div>

          {/* SECURITY STATUS */}
          {/* <div className="glass-card p-8 rounded-[2.5rem] border border-slate-100 shadow-lg">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
              <FiShield className="text-blue-600" /> SECURITY
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/30">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-white rounded-xl text-emerald-600 shadow-sm border border-emerald-50"><FiShield size={16} /></div>
                  <p className="text-[11px] font-black text-slate-700 uppercase">MFA ACTIVE</p>
                </div>
                <FiCheckCircle className="text-emerald-500" />
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50/50 rounded-2xl border border-blue-100/30">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-white rounded-xl text-blue-600 shadow-sm border border-blue-50"><FiMapPin size={16} /></div>
                  <p className="text-[11px] font-black text-slate-700 uppercase">LOCATION ACCESS</p>
                </div>
                <FiCheckCircle className="text-blue-400" />
              </div>
            </div>
          </div> */}
        </div>

        {/* RIGHT COLUMN: DETAILS */}
        <div className="lg:col-span-2">
          <div className="glass-card p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl min-h-full">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-[0.3em] flex items-center gap-3">
                <RiSuitcaseLine size={18} className="text-indigo-600" /> PERSONAL DETAILS
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              <ProfileItem icon={<FiMail size={20} />} label="Email Address" value={users?.email} color="blue" />
              <ProfileItem icon={<FiSmartphone size={20} />} label="Phone Number" value={users?.phone || "N/A"} color="indigo" />
              <ProfileItem icon={<FiBriefcase size={20} />} label="Department" value={users?.department} color="emerald" />
              <ProfileItem icon={<FiAward size={20} />} label="Designation" value={users?.designation} color="amber" />
              <ProfileItem icon={<FiUsers size={20} />} label="Gender" value={users?.gender} capitalize color="rose" />
              <ProfileItem icon={<FiCalendar size={20} />} label="Joining Date" value={users?.created_at ? formatDate(users.created_at) : "—"} color="slate" />
            </div>

            {/* <div className="mt-16 p-6 bg-slate-50 rounded-3xl border border-slate-100 flex items-center gap-4">
              <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200">
                <FiShield size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Account Privacy</p>
                <p className="text-xs text-slate-400 font-medium">Your account information is encrypted and visible only to authorized personnel.</p>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;
