import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import {
  RiDashboardLine,
  RiGroupLine,
  RiTaskLine,
  RiCloseFill,
  RiBriefcaseLine,
  RiRepeatLine,
  RiPhoneLine,
  RiMessage2Line,
  RiUser3Line,
  RiTeamLine,
  RiCalendarEventLine,
  RiFingerprintLine,
  RiStackLine,
  RiAwardLine,
  RiFileChartLine,
  RiUserSmileLine,
  RiShieldUserLine,
} from "react-icons/ri";
import logo from "../../assets/logo.png";

// Grouped navigation structure for Admin users
const ADMIN_GROUPS = [
  {
    label: "Overview",
    items: [{ name: "Dashboard", path: "/admin/dashboard", icon: RiDashboardLine }],
  },
  {
    label: "CRM & Sales",
    items: [
      { name: "Leads", path: "/admin/leads", icon: RiGroupLine },
      { name: "Follow-Ups", path: "/admin/followups", icon: RiRepeatLine },
      { name: "Call History", path: "/admin/callhistory", icon: RiPhoneLine },
      { name: "SMS History", path: "/admin/smshistory", icon: RiMessage2Line },
    ],
  },
  {
    label: "Work & Schedule",
    items: [
      { name: "Tasks", path: "/admin/tasks", icon: RiTaskLine },
      { name: "Projects", path: "/admin/projects", icon: RiBriefcaseLine },
      { name: "Meetings", path: "/admin/meetings", icon: RiTeamLine },
      { name: "Calendar", path: "/admin/calendar", icon: RiCalendarEventLine },
      { name: "Reports", path: "/admin/report", icon: RiFileChartLine },
    ],
  },
  {
    label: "Team & Account",
    items: [
      { name: "Attendance", path: "/admin/attendance", icon: RiFingerprintLine },
      { name: "Users", path: "/admin/users", icon: RiUser3Line },
      { name: "Departments", path: "/admin/departments", icon: RiStackLine },
      { name: "Designations", path: "/admin/designations", icon: RiAwardLine },
      { name: "Profile", path: "/admin/profile", icon: RiUserSmileLine },
    ],
  },
];

// Grouped navigation structure for Employee users
const USER_GROUPS = [
  {
    label: "Overview",
    items: [{ name: "Dashboard", path: "/user/dashboard", icon: RiDashboardLine }],
  },
  {
    label: "CRM & Sales",
    items: [
      { name: "Leads", path: "/user/leads", icon: RiGroupLine },
      { name: "Follow-Ups", path: "/user/followups", icon: RiRepeatLine },
      { name: "Call History", path: "/user/callhistory", icon: RiPhoneLine },
      { name: "SMS History", path: "/user/smslogs", icon: RiMessage2Line },
    ],
  },
  {
    label: "Work & Schedule",
    items: [
      { name: "Tasks", path: "/user/tasks", icon: RiTaskLine },
      { name: "Projects", path: "/user/projects", icon: RiBriefcaseLine },
      { name: "Meetings", path: "/user/meetings", icon: RiTeamLine },
      { name: "Calendar", path: "/user/calendar", icon: RiCalendarEventLine },
    ],
  },
  {
    label: "HR & Account",
    items: [
      { name: "Attendance", path: "/user/attendance", icon: RiFingerprintLine },
      { name: "Profile", path: "/user/profile", icon: RiUserSmileLine },
    ],
  },
];

const Sidebar = ({ role, isOpen, onClose }) => {
  const location = useLocation();
  const isAdmin = role === "admin";
  const groups = isAdmin ? ADMIN_GROUPS : USER_GROUPS;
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
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-950 text-slate-300 flex flex-col border-r border-slate-800/80 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
          <Link to={homePath} className="flex items-center gap-2.5">
            <img src={logo} alt="CRM Logo" className="h-7.5 object-contain" />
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

        {/* Grouped Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto scrollbar-hide">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                        isActive
                          ? "bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-xs"
                          : "text-slate-300 border border-transparent hover:bg-slate-800/70 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          size={17}
                          className={isActive ? "text-blue-400 shrink-0" : "text-slate-400 shrink-0"}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Clean Workspace Footer (no duplicate Logout button) */}
        <div className="p-3.5 border-t border-slate-800/80 shrink-0">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="w-8 h-8 rounded-lg bg-blue-600/15 text-blue-400 flex items-center justify-center shrink-0">
              <RiShieldUserLine size={17} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">
                {isAdmin ? "Admin Workspace" : "Employee Portal"}
              </p>
              <p className="text-[11px] text-slate-500 truncate">Script India CRM</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
