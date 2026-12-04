import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiUser,
  FiMail,
  FiUsers,
  FiBriefcase,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiLock,
} from "react-icons/fi";
import api from "../../utils/RoutingApi";
import { formatDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import Badge from "../../components/common/Badge";

const DetailCard = ({ icon, label, value }) => {
  const IconComponent = icon;
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600 shrink-0">
        <IconComponent size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-slate-800 truncate">{value || "—"}</p>
      </div>
    </div>
  );
};

// Shared profile page for both Admin and Employee accounts
const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get("/user/profile");
        setProfile(response.data);
      } catch {
        setError("Failed to load profile details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  if (error || !profile) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm">
        {error || "Profile not available."}
      </div>
    );
  }

  const settingsPath = profile.role === "admin" ? "/admin/settings" : "/user/settings";
  const imageSrc = profile.image
    ? profile.image.startsWith("http")
      ? profile.image
      : `${import.meta.env.VITE_BACKEND_URL}${profile.image}`
    : null;

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="View your account details and organizational assignment."
        actions={
          <Link
            to={settingsPath}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
          >
            <FiLock size={16} />
            Change Password
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600" />
          <div className="px-6 pb-6 text-center">
            <div className="-mt-12 mx-auto w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-md bg-slate-100 flex items-center justify-center">
              {imageSrc ? (
                <img src={imageSrc} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <FiUser size={34} className="text-slate-400" />
              )}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-4">{profile.name}</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {profile.designation_name || (profile.role === "admin" ? "Administrator" : "Employee")}
            </p>

            <div className="mt-4 flex items-center justify-center gap-2">
              <Badge color={profile.role === "admin" ? "indigo" : "blue"}>
                {profile.role === "admin" ? "Admin" : "Employee"}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                <FiCheckCircle size={12} /> Active
              </span>
            </div>
          </div>
        </div>

        {/* Account Details Grid */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-800 mb-4">Personal & Role Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DetailCard icon={FiMail} label="Email Address" value={profile.email} />
            <DetailCard icon={FiBriefcase} label="Department" value={profile.department_name} />
            <DetailCard icon={FiAward} label="Designation" value={profile.designation_name} />
            <DetailCard icon={FiUsers} label="Gender" value={profile.gender} />
            <DetailCard icon={FiCalendar} label="Joined On" value={formatDate(profile.created_at)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
