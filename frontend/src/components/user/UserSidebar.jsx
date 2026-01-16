import { Link, useLocation, useParams } from "react-router-dom";
import { useState } from "react";
import {
  RiMenu2Fill,
  RiUser3Fill,
  RiGroupFill,
  RiTaskFill,
  RiCloseFill,
  RiBriefcaseFill,
  RiRepeatFill,
  RiCalendar2Fill,
  RiLogoutBoxRFill,
  RiPhoneFill,
  RiMessage2Fill
} from "react-icons/ri";

import logo from "../../assets/logo.png";

const UserSidebar = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const menu = [
    { name: "Profile", path: `/user/profile`, icon: <RiUser3Fill /> },
    { name: "My Leads", path: `/user/leads`, icon: <RiGroupFill /> },
    { name: "My Tasks", path: `/user/tasks`, icon: <RiTaskFill /> },
    { name: "My Projects", path: `/user/projects`, icon: <RiBriefcaseFill /> },
    { name: "My FollowUps", path: `/user/followups`, icon: <RiRepeatFill /> },
    { name: "My Meetings", path: `/user/meetings`, icon: <RiCalendar2Fill /> },
    { name: "My Calendar", path: `/user/calendar`, icon: <RiCalendar2Fill /> },
    { name: "Call History", path: `/user/callhistory`, icon: <RiPhoneFill /> },
    { name: "SMS Logs", path: `/user/smslogs`, icon: <RiMessage2Fill /> },
    { name: "Logout", path: `/logout`, icon: <RiLogoutBoxRFill /> },
  ];

  return (
    <>
      {/* MOBILE HAMBURGER */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded-lg shadow"
        onClick={() => setOpen(true)}
      >
        <RiMenu2Fill size={22} />
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed lg:static top-0 left-0 min-h-screen w-[260px]
          bg-[#0b1d36] flex flex-col shadow-xl overflow-hidden
          transform transition-transform duration-300 z-50
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
          
        `}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-4 h-[72px] border-b border-white/10">
          <Link to={'/user/profile'}><img src={logo} alt="logo" className="h-9 mx-auto object-contain" /></Link>
          <button
            className="lg:hidden text-white"
            onClick={() => setOpen(false)}
          >
            <RiCloseFill size={24} />
          </button>
        </div>

        {/* MENU */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto scrollbar-hide">
          {menu.map((item, index) => {
            const active = location.pathname === item.path;

            return (
              <Link
                key={index}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`
                  relative flex items-center gap-4 px-4 py-3 rounded-lg
                  text-sm md:text-[15px] font-semibold tracking-wide
                  transition-all duration-200
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                {/* ICON */}
                <span
                  className={`text-[20px] ${
                    active ? "text-white" : "text-slate-400"
                  }`}
                >
                  {item.icon}
                </span>

                {/* LABEL */}
                <span className="whitespace-nowrap">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* FOOTER */}
        <div className="h-[48px] flex items-center justify-center border-t border-white/10">
          <p className="text-xs text-slate-400">
            © ScriptIndia CRM
          </p>
        </div>
      </aside>
    </>
  );
};

export default UserSidebar;
