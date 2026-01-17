import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  RiDashboardFill,
  RiGroupFill,
  RiUser3Fill,
  RiBriefcaseFill,
  RiTaskFill,
  RiLogoutBoxRFill,
  RiCalendar2Fill,
  RiVideoChatFill,
  RiFolderChartFill,
  RiMenu2Fill,
  RiCloseFill
} from "react-icons/ri";
import { TbReportAnalytics } from "react-icons/tb";
import logo from "../../assets/logo.png";

const AdminSidebar = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const menu = [
    { name: "Dashboard", path: "/admin/dashboard", icon: <RiDashboardFill /> },
    { name: "Leads", path: "/admin/leads", icon: <RiGroupFill /> },
    { name: "Departments", path: "/admin/departments", icon: <RiBriefcaseFill /> },
    { name: "Designations", path: "/admin/designations", icon: <RiBriefcaseFill /> },
    { name: "Tasks", path: "/admin/tasks", icon: <RiTaskFill /> },
    { name: "Users", path: "/admin/users", icon: <RiUser3Fill /> },
    { name: "Reports", path: "/admin/report", icon: <TbReportAnalytics /> },
    { name: "Projects", path: "/admin/projects", icon: <RiFolderChartFill /> },
    { name: "Calendar", path: "/admin/calendar", icon: <RiCalendar2Fill /> },
    { name: "Meetings", path: "/admin/meetings", icon: <RiVideoChatFill /> },
    { name: "Logout", path: "/logout", icon: <RiLogoutBoxRFill /> },
  ];

  return (
    <>
      {/* MOBILE HAMBURGER */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded-lg shadow-md hover:shadow-lg 
          transition-all duration-200 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
      >
        <RiMenu2Fill size={22} className="text-gray-700" />
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed lg:static top-0 left-0 h-screen w-[260px]
          bg-[#0b1d36] flex flex-col shadow-xl
          transform transition-transform duration-300 ease-in-out z-50
          ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
        aria-label="Admin navigation"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-4 h-[72px] border-b border-white/10">
          <Link to={'/admin/dashboard'}><img src={logo} alt="logo" className="h-9 ml-10" /></Link>
          <button
            className="lg:hidden text-white hover:bg-white/10 rounded-lg p-1 transition-colors duration-200 
              focus:outline-none focus:ring-2 focus:ring-white/50"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
          >
            <RiCloseFill size={24} />
          </button>
        </div>

        {/* MENU */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto scrollbar-hide" aria-label="Admin menu">
          {menu.map((item, index) => {
            const active = location.pathname === item.path;

            return (
              <Link
                key={index}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`
                  relative flex items-center gap-4 px-4 py-3 rounded-lg
                  text-sm md:text-[15px] font-semibold
                  transition-all duration-200 ease-in-out
                  transform hover:translate-x-1
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }
                `}
                aria-current={active ? "page" : undefined}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <span className={`text-[20px] transition-transform duration-200 ${active ? "scale-110" : ""}`}>
                  {item.icon}
                </span>
                <span className="whitespace-nowrap">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* FOOTER */}
        <footer className="h-[48px] flex items-center justify-center border-t border-white/10">
          <p className="text-xs text-slate-400">© ScriptIndia CRM</p>
        </footer>
      </aside>
    </>
  );
};

export default AdminSidebar;
