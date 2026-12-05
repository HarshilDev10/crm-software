import { useEffect, useState } from "react";
import {
  FiUser,
  FiMail,
  FiUsers,
  FiBriefcase,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiShield,
} from "react-icons/fi";
import api, { getBackendUrl } from "../../utils/RoutingApi";
import { formatDate } from "../../utils/formatters";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import Badge from "../../components/common/Badge";

const InfoItem = ({ icon, label, value }) => {
  const IconComponent = icon;
  return (
    <div className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-slate-50/70">
      <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0">
        <IconComponent size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-sm sm:text-base font-semibold text-slate-800 mt-0.5 truncate">
          {value || "—"}
        </p>
      </div>
    </div>
  );
};

// Clean, focused full-page profile view displaying only essential user details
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

  const isAdmin = profile.role === "admin";
  const imageSrc = profile.image
    ? profile.image.startsWith("http")
      ? profile.image
      : `${getBackendUrl()}${profile.image}`
    : null;

  const initials = profile.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("")
    : "";

  return (
    <div className="w-full min-h-[calc(100vh-7rem)] flex flex-col">
      <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Top Cover */}
        <div className="h-32 sm:h-40 bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-800 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        </div>

        {/* Identity Header */}
        <div className="px-6 sm:px-10 pb-7 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 sm:-mt-16 relative z-10">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-slate-100 flex items-center justify-center shrink-0">
              {imageSrc ? (
                <img src={imageSrc} alt={profile.name} className="w-full h-full object-cover" />
              ) : initials ? (
                <span className="text-3xl font-bold text-blue-700 bg-blue-50 w-full h-full flex items-center justify-center">
                  {initials}
                </span>
              ) : (
                <FiUser size={38} className="text-slate-400" />
              )}
            </div>

            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {profile.name}
                </h1>
                <Badge color={isAdmin ? "indigo" : "blue"}>
                  {isAdmin ? "Administrator" : "Employee"}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                  <FiCheckCircle size={12} /> Active
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {profile.designation_name || (isAdmin ? "System Administrator" : "Team Member")} • {profile.email}
              </p>
            </div>
          </div>
        </div>

        {/* Essential Details Grid */}
        <div className="p-6 sm:p-10 flex-1">
          <h2 className="text-base font-bold text-slate-800 mb-5">Account Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <InfoItem icon={FiUser} label="Full Name" value={profile.name} />
            <InfoItem icon={FiMail} label="Email Address" value={profile.email} />
            <InfoItem
              icon={FiShield}
              label="Role"
              value={isAdmin ? "Administrator" : "Employee"}
            />
            {!isAdmin && (
              <>
                <InfoItem
                  icon={FiBriefcase}
                  label="Department"
                  value={profile.department_name || "—"}
                />
                <InfoItem
                  icon={FiAward}
                  label="Designation"
                  value={profile.designation_name || "—"}
                />
                <InfoItem icon={FiUsers} label="Gender" value={profile.gender || "—"} />
              </>
            )}
            <InfoItem icon={FiCalendar} label="Joined On" value={formatDate(profile.created_at)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
