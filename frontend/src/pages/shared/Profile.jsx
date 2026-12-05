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
  FiShield,
  FiHash,
  FiArrowRight,
  FiClock,
} from "react-icons/fi";
import api, { getBackendUrl } from "../../utils/RoutingApi";
import { formatDate } from "../../utils/formatters";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import Badge from "../../components/common/Badge";

const InfoField = ({ icon, label, value, accent = "blue" }) => {
  const IconComponent = icon;
  const accentStyles = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    slate: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <div className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:shadow-sm transition-all">
      <div
        className={`w-11 h-11 flex items-center justify-center rounded-xl border shrink-0 ${
          accentStyles[accent] || accentStyles.blue
        }`}
      >
        <IconComponent size={19} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-sm sm:text-base font-semibold text-slate-800 mt-1 break-words">
          {value || "—"}
        </p>
      </div>
    </div>
  );
};

// Full-page profile view shared by both Admin and Employee accounts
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
  const dashboardPath = isAdmin ? "/admin/dashboard" : "/user/dashboard";
  const calendarPath = isAdmin ? "/admin/calendar" : "/user/calendar";
  const attendancePath = isAdmin ? "/admin/attendance" : "/user/attendance";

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

  const accessCapabilities = isAdmin
    ? [
        "Manage employees, departments, and designations",
        "Create, assign, and export leads & follow-ups",
        "Schedule meetings and oversee team tasks & projects",
        "Monitor daily attendance and approve leave requests",
      ]
    : [
        "Manage assigned leads, calls, SMS, and follow-ups",
        "Update assigned tasks and submit project work reports",
        "Check in/out daily and submit leave applications",
        "View personal schedule across meetings and calendar",
      ];

  return (
    <div className="w-full min-h-[calc(100vh-7rem)] flex flex-col gap-6">
      {/* Full-Width Hero Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="relative h-36 sm:h-44 bg-gradient-to-r from-slate-900 via-blue-800 to-indigo-700 overflow-hidden">
          <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-16 left-1/3 w-64 h-64 rounded-full bg-blue-400/20 blur-3xl" />
        </div>

        <div className="px-6 sm:px-8 pb-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 -mt-14 sm:-mt-16 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-slate-100 flex items-center justify-center shrink-0">
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : initials ? (
                  <span className="text-3xl font-bold text-blue-700 bg-blue-50 w-full h-full flex items-center justify-center">
                    {initials}
                  </span>
                ) : (
                  <FiUser size={40} className="text-slate-400" />
                )}
              </div>

              <div className="pt-1 sm:pb-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {profile.name}
                  </h1>
                  <Badge color={isAdmin ? "indigo" : "blue"}>
                    {isAdmin ? "Administrator" : "Employee"}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                    <FiCheckCircle size={12} /> Active
                  </span>
                </div>

                <p className="text-sm text-slate-500 mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>{profile.designation_name || (isAdmin ? "System Administrator" : "Team Member")}</span>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <span className="text-slate-600 font-medium">{profile.email}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
              >
                Go to Dashboard <FiArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Full-Height Details Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1">
        {/* Left: Detailed Account & Organizational Info */}
        <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Personal &amp; Role Information
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Account identity, department mapping, and membership timeline.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 w-fit">
                <FiHash size={13} className="text-slate-500" />
                Account ID: {profile.id}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <InfoField
                icon={FiUser}
                label="Full Name"
                value={profile.name}
                accent="blue"
              />
              <InfoField
                icon={FiMail}
                label="Email Address"
                value={profile.email}
                accent="indigo"
              />
              <InfoField
                icon={FiBriefcase}
                label="Department"
                value={
                  profile.department_name ||
                  (isAdmin ? "Organization-wide Administration" : "Not Assigned")
                }
                accent="amber"
              />
              <InfoField
                icon={FiAward}
                label="Designation"
                value={
                  profile.designation_name ||
                  (isAdmin ? "Administrator" : "Not Assigned")
                }
                accent="emerald"
              />
              <InfoField
                icon={FiUsers}
                label="Gender"
                value={profile.gender || "Not Specified"}
                accent="slate"
              />
              <InfoField
                icon={FiCalendar}
                label="Member Since"
                value={formatDate(profile.created_at)}
                accent="blue"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shrink-0">
                <FiClock size={17} />
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Need to update your name, photo, department, or designation?{" "}
                <span className="font-semibold text-slate-800">
                  {isAdmin
                    ? "Manage team records in the Users module."
                    : "Contact your CRM administrator to update organization details."}
                </span>
              </p>
            </div>
            {isAdmin && (
              <Link
                to="/admin/users"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                Open Users →
              </Link>
            )}
          </div>
        </div>

        {/* Right: Role Permissions & Quick Workspace Shortcuts */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                <FiShield size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Role &amp; Access</h2>
                <p className="text-xs text-slate-500">
                  Permissions assigned to your account
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-3">
              {accessCapabilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-600"
                >
                  <FiCheckCircle
                    size={16}
                    className="text-emerald-600 shrink-0 mt-0.5"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 pt-5 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Quick Workspace Links
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5">
              <Link
                to={attendancePath}
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-sm font-semibold text-slate-700 transition-colors"
              >
                <span>Attendance &amp; Leaves</span>
                <FiArrowRight size={15} className="text-slate-400" />
              </Link>
              <Link
                to={calendarPath}
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-sm font-semibold text-slate-700 transition-colors"
              >
                <span>Schedule Calendar</span>
                <FiArrowRight size={15} className="text-slate-400" />
              </Link>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-600 leading-relaxed">
              Session protected via HTTP-only JWT cookie authentication with 20-minute inactivity auto-logout.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
