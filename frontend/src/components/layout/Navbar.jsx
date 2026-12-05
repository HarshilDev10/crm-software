import { Link, useLocation } from "react-router-dom";
import { FiChevronRight, FiLogOut, FiMenu, FiUser } from "react-icons/fi";
import NotificationPanel from "../ui/NotificationPanel";

// Map URL paths to subtle breadcrumb labels (avoids duplicating the main PageHeader title below)
const BREADCRUMBS = {
  "/admin/dashboard": "Overview",
  "/admin/leads": "CRM / Leads",
  "/admin/tasks": "Work / Tasks",
  "/admin/meetings": "Schedule / Meetings",
  "/admin/projects": "Work / Projects",
  "/admin/followups": "CRM / Follow-Ups",
  "/admin/calendar": "Schedule / Calendar",
  "/admin/attendance": "Team / Attendance",
  "/admin/report": "Work / Reports",
  "/admin/callhistory": "CRM / Call History",
  "/admin/smshistory": "CRM / SMS History",
  "/admin/users": "Team / Users",
  "/admin/departments": "Team / Departments",
  "/admin/designations": "Team / Designations",
  "/admin/profile": "Account / Profile",
  "/user/dashboard": "Overview",
  "/user/leads": "CRM / Leads",
  "/user/tasks": "Work / Tasks",
  "/user/meetings": "Schedule / Meetings",
  "/user/projects": "Work / Projects",
  "/user/followups": "CRM / Follow-Ups",
  "/user/calendar": "Schedule / Calendar",
  "/user/attendance": "HR / Attendance",
  "/user/callhistory": "CRM / Call History",
  "/user/smslogs": "CRM / SMS History",
  "/user/profile": "Account / Profile",
};

const Navbar = ({ user, onMenuOpen, onLogout }) => {
  const location = useLocation();
  const isAdmin = user?.role === "admin";
  const portalLabel = isAdmin ? "Admin Portal" : "Employee Portal";
  const sectionLabel = BREADCRUMBS[location.pathname] || "Workspace";
  const profilePath = isAdmin ? "/admin/profile" : "/user/profile";

  return (
    <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shrink-0">
      {/* Left: Mobile Drawer Button & Subtle Breadcrumb (single page heading stays in PageHeader) */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <FiMenu size={19} />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
          <span className="font-semibold text-slate-500 hidden sm:inline">{portalLabel}</span>
          <FiChevronRight size={14} className="text-slate-400 hidden sm:inline shrink-0" />
          <span className="font-semibold text-slate-800 truncate">{sectionLabel}</span>
        </nav>
      </div>

      {/* Right: Notifications, Role Pill, Profile Link, Logout */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <NotificationPanel />

        <span
          className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
            isAdmin
              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {isAdmin ? "Admin" : "Employee"}
        </span>

        <Link
          to={profilePath}
          className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-slate-100 transition-colors"
          title="View Profile"
        >
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center overflow-hidden border border-blue-200 shrink-0">
            {user?.image ? (
              <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
            ) : user?.name ? (
              user.name.charAt(0).toUpperCase()
            ) : (
              <FiUser size={15} />
            )}
          </div>
          <div className="hidden md:block text-left leading-tight">
            <p className="text-xs font-semibold text-slate-800 max-w-[130px] truncate">
              {user?.name || "User"}
            </p>
            <p className="text-[11px] text-slate-500 max-w-[130px] truncate">
              {user?.email || ""}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onLogout}
          title="Sign Out"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
        >
          <FiLogOut size={15} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
