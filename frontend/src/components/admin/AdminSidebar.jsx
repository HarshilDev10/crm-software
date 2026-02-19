import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    RiMenu2Fill,
    RiDashboardLine,
    RiGroupLine,
    RiTaskLine,
    RiCloseFill,
    RiBriefcaseLine,
    RiRepeatLine,
    RiCalendar2Line,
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
} from "react-icons/ri";

import logo from "../../assets/logo.png";
import NotificationPanel from "../ui/NotificationPanel";

const AdminSidebar = () => {
    const location = useLocation();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setOpen(false);
    }, [location.pathname]);

    const menu = [
        { name: "Dashboard", path: "/admin/dashboard", icon: <RiDashboardLine /> },
        { name: "Users", path: "/admin/users", icon: <RiUser3Line /> },
        { name: "Leads", path: "/admin/leads", icon: <RiGroupLine /> },
        { name: "Tasks", path: "/admin/tasks", icon: <RiTaskLine /> },
        { name: "Projects", path: "/admin/projects", icon: <RiBriefcaseLine /> },
        { name: "Follow-Ups", path: "/admin/followups", icon: <RiRepeatLine /> },
        { name: "Meetings", path: "/admin/meetings", icon: <RiTeamLine /> },
        { name: "Calendar", path: "/admin/calendar", icon: <RiCalendarEventLine /> },
        { name: "Call History", path: "/admin/callhistory", icon: <RiPhoneLine /> },
        { name: "SMS History", path: "/admin/smshistory", icon: <RiMessage2Line /> },
        { name: "Attendance", path: "/admin/attendance", icon: <RiFingerprintLine /> },
        { name: "Departments", path: "/admin/departments", icon: <RiStackLine /> },
        { name: "Designations", path: "/admin/designations", icon: <RiAwardLine /> },
        { name: "Report", path: "/admin/report", icon: <RiFileChartLine /> },
    ];

    return (
        <>
            {/* OVERLAY FOR MOBILE */}
            {open && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] lg:hidden animate-fadeIn"
                    onClick={() => setOpen(false)}
                ></div>
            )}

            {/* MOBILE HAMBURGER */}
            {!open && (
                <button
                    className="lg:hidden fixed top-5 left-5 z-[70] bg-white text-blue-600 p-3 rounded-2xl shadow-xl border border-slate-100 animate-scaleUp"
                    onClick={() => setOpen(true)}
                >
                    <RiMenu2Fill size={24} />
                </button>
            )}

            {/* SIDEBAR */}
            <aside
                className={`
          fixed top-0 left-0 h-screen w-[260px]
          bg-[#0f172a] flex flex-col shadow-2xl
          transform transition-all duration-500 ease-in-out z-[65]
          border-r border-white/5
          rounded-r-4xl
          ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          lg:relative lg:shadow-none
        `}
            >
                {/* HEADER / LOGO */}
                <div className="flex items-center justify-between px-6 h-[65px] border-b border-white/5 relative overflow-hidden shrink-0">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/10 to-transparent opacity-50"></div>
                    <Link to="/admin/dashboard" className="relative z-10 ml-8">
                        <img src={logo} alt="logo" className="h-8 object-contain" />
                    </Link>

                    <div className="flex items-center gap-2 relative z-10">
                        <NotificationPanel dark />
                        {/* CLOSE BUTTON MOBILE */}
                        <button
                            className="lg:hidden text-slate-400 hover:text-white transition-colors"
                            onClick={() => setOpen(false)}
                        >
                            <RiCloseFill size={24} />
                        </button>
                    </div>
                </div>

                {/* MENU ITEMS - SCROLLABLE */}
                <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto custom-scrollbar relative z-10">
                    {menu.map((item, index) => {
                        const active = location.pathname === item.path;

                        return (
                            <Link
                                key={index}
                                to={item.path}
                                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl
                  text-sm font-bold transition-all duration-300 group relative
                  ${active
                                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/40"
                                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                                    }
                `}
                            >
                                {/* ACTIVE GLOW EFFECT */}
                                {active && (
                                    <div className="absolute inset-0 rounded-xl bg-blue-400/20 blur-md -z-10 animate-pulse"></div>
                                )}

                                {/* ICON */}
                                <span
                                    className={`text-[18px] transition-transform duration-300 group-hover:scale-110 shrink-0 ${active ? "text-white" : "text-slate-500 group-hover:text-blue-400"
                                        }`}
                                >
                                    {item.icon}
                                </span>

                                {/* LABEL */}
                                <span className="tracking-tight">{item.name}</span>

                                {active && (
                                    <div className="absolute right-2 w-1 h-1 bg-white rounded-full shadow-[0_0_8px_#fff]"></div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* LOGOUT BUTTON */}
                <div className="px-3 py-3 border-t border-white/5 shrink-0">
                    <Link
                        to="/logout"
                        className="flex items-center justify-center gap-3 px-4 py-2 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all group"
                    >
                        <span className="text-[18px] transition-transform group-hover:translate-x-1">
                            <RiLogoutBoxRLine />
                        </span>
                        <span>Sign Out</span>
                    </Link>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
