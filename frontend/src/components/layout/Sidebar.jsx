import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import {
  RiDashboardLine,
  RiGroupLine,
  RiTaskLine,
  RiCloseFill,
  RiBriefcaseLine,
  RiRepeatLine,
  RiLogoutBoxRLine,
  RiPhoneLine,
  RiMessage2Line,
  RiUser3Line,
  RiSettings4Line,
  RiTeamLine,
  RiCalendarEventLine,
  RiFingerprintLine,
  RiStackLine,
  RiAwardLine,
  RiFileChartLine,
  RiUserSmileLine,
} from "react-icons/ri";
import logo from "../../assets/logo.png";

// Menu items for Admin users
const ADMIN_MENU = [
  { name: "Dashboard", path: "/admin/dashboard", icon: RiDashboardLine },
  { name: "Leads", path: "/admin/leads", icon: RiGroupLine },
  { name: "Tasks", path: "/admin/tasks", icon: RiTaskLine },
  { name: "Meetings", path: "/admin/meetings", icon: RiTeamLine },
  { name: "Projects", path: "/admin/projects", icon: RiBriefcaseLine },
  { name: "Follow-Ups", path: "/admin/followups", icon: RiRepeatLine },
  { name: "Calendar", path: "/admin/calendar", icon: RiCalendarEventLine },
  { name: "Attendance", path: "/admin/attendance", icon: RiFingerprintLine },
  { name: "Reports", path: "/admin/report", icon: RiFileChartLine },
  { name: "Call History", path: "/admin/callhistory", icon: RiPhoneLine },
  { name: "SMS History", path: "/admin/smshistory", icon: RiMessage2Line },
  { name: "Users", path: "/admin/users", icon: RiUser3Line },
  { name: "Departments", path: "/admin/departments", icon: RiStackLine },
  { name: "Designations", path: "/admin/designations", icon: RiAwardLine },
  { name: "Profile", path: "/admin/profile", icon: RiUserSmileLine },
  { name: "Settings", path: "/admin/settings", icon: RiSettings4Line },
];

// Menu items for Employee users
const USER_MENU = [
  { name: "Dashboard", path: "/user/dashboard", icon: RiDashboardLine },
  { name: "Leads", path: "/user/leads", icon: RiGroupLine },
  { name: "Tasks", path: "/user/tasks", icon: RiTaskLine },
  { name: "Meetings", path: "/user/meetings", icon: RiTeamLine },
  { name: "Projects", path: "/user/projects", icon: RiBriefcaseLine },
  { name: "Follow-Ups", path: "/user/followups", icon: RiRepeatLine },
  { name: "Calendar", path: "/user/calendar", icon: RiCalendarEventLine },
  { name: "Attendance", path: "/user/attendance", icon: RiFingerprintLine },
  { name: "Call History", path: "/user/callhistory", icon: RiPhoneLine },
  { name: "SMS History", path: "/user/smslogs", icon: RiMessage2Line },
  { name: "Profile", path: "/user/profile", icon: RiUserSmileLine },
  { name: "Settings", path: "/user/settings", icon: RiSettings4Line },
];

const Sidebar = ({ role, isOpen, onClose, onLogout }) => {
  const location = useLocation();
  const isAdmin = role === "admin";
  const menuItems = isAdmin ? ADMIN_MENU : USER_MENU;
  const homePath = isAdmin ? "/admin/dashboard" : "/user/dashboard";

  // Automatically close the mobile drawer when navigating to another page
  useEffect(() => {
    onClose();
  }, [location.pathname, onClose]);

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo & Close Button */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <Link to={homePath} className="flex items-center gap-2.5">
            <img src={logo} alt="CRM Logo" className="h-8 object-contain" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <RiCloseFill size={22} />
          </button>
        </div>

        {/* Scrollable Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon
                  size={18}
                  className={isActive ? "text-white shrink-0" : "text-slate-400 shrink-0"}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sign Out Footer */}
        <div className="p-3 border-t border-slate-800 shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <RiLogoutBoxRLine size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

