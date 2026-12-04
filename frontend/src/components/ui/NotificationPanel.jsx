import React, { useEffect, useState, useCallback, useRef } from "react";
import { FiBell, FiX, FiCheckCircle, FiTrash2, FiClock, FiInfo, FiZap } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import toast from "react-hot-toast";
import socket from "../../utils/socket";

const TYPE_STYLES = {
    FOLLOWUP: { icon: <FiZap size={14} />, bg: "bg-indigo-50", text: "text-indigo-600", dot: "bg-indigo-500" },
    TASK: { icon: <FiCheckCircle size={14} />, bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500" },
    default: { icon: <FiInfo size={14} />, bg: "bg-blue-50", text: "text-blue-600", dot: "bg-blue-500" },
};

const getTypeStyle = (type) => TYPE_STYLES[type] || TYPE_STYLES.default;

const formatDateTime = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });
};

const NotificationPanel = ({ dark = false }) => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread] = useState(0);
    const [loading, setLoading] = useState(false);
    const panelRef = useRef(null);

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get("/notifications");
            setNotifications(res.data);
            setUnread(res.data.filter((n) => n.status === "UNREAD").length);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleMarkAllRead = async () => {
        try {
            await api.put("/notifications/read-all");
            fetchNotifications();
            toast.success("All marked as read!");
        } catch {
            toast.error("Failed to mark as read");
        }
    };

    const handleClearAll = async () => {
        try {
            await api.delete("/notifications/clear");
            setNotifications([]);
            setUnread(0);
            toast.success("Cleared all notifications");
        } catch {
            toast.error("Failed to clear notifications");
        }
    };

    // Real-time: fetch on any relevant socket event
    const handleSocketEvent = useCallback(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    useEffect(() => {
        fetchNotifications();

        const events = [
            "followup:created",
            "task:created", "task:updated",
            "lead:created", "lead:updated", "lead:assigned",
            "project:created", "project:updated", "project:assigned",
            "meeting:created", "meeting:updated",
            "notification:new",
        ];

        events.forEach((ev) => socket.on(ev, handleSocketEvent));
        return () => events.forEach((ev) => socket.off(ev, handleSocketEvent));
    }, [fetchNotifications, handleSocketEvent]);

    // Close on outside click
    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [open]);

    return (
        <div className="relative" ref={panelRef}>
            {/* BELL BUTTON */}
            <button
                onClick={() => { setOpen((prev) => !prev); if (!open) fetchNotifications(); }}
                className={`relative p-2.5 rounded-2xl cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm group ${dark
                        ? "bg-white/10 text-white hover:bg-white/20"
                        : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                    }`}
                aria-label="Notifications"
            >
<<<<<<< HEAD
                <FiBell size={20} className="group-hover:rotate-12 transition-transform" />
=======
                <FiBell size={22} className={`group-hover:rotate-12 transition-transform ${unread > 0 ? "animate-bounce" : ""}`} />
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                {unread > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                        {unread > 99 ? "99+" : unread}
                    </span>
                )}
            </button>

            {/* PANEL */}
            {open && (
                <>
                    {/* Backdrop (mobile full-screen only) */}
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[90] sm:hidden"
                        onClick={() => setOpen(false)}
                    />

                    <div className="
            fixed sm:absolute right-0 sm:right-0 top-0 sm:top-12
            w-full sm:w-[400px] h-full sm:h-auto sm:max-h-[85vh]
            bg-white sm:rounded-3xl shadow-2xl z-[95]
            flex flex-col overflow-hidden
            border border-slate-100
            animate-slideDown
          ">
                        {/* HEADER */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white shrink-0">
                            <div>
                                <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                                    <FiBell className="text-blue-600" />
                                    Notifications
                                    {unread > 0 && (
                                        <span className="px-2.5 py-0.5 bg-blue-600 text-white text-[10px] font-black rounded-full">
                                            {unread} new
                                        </span>
                                    )}
                                </h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                    Updates & Alerts
                                </p>
                            </div>
                            <button
                                onClick={() => setOpen(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* NOTIFICATION LIST */}
<<<<<<< HEAD
                        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar py-3 px-4 space-y-2">
=======
                        <div className="flex-1 overflow-y-auto custom-scrollbar py-3 px-4 space-y-2 max-h-[60vh] sm:max-h-full">
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
                                        <FiBell size={32} className="text-slate-300" />
                                    </div>
                                    <p className="font-bold text-slate-500 text-sm">All caught up!</p>
                                    <p className="text-xs text-slate-400 mt-1">No notifications right now.</p>
                                </div>
                            ) : (
                                notifications.map((n, idx) => {
                                    const style = getTypeStyle(n.reference_type);
                                    const isUnread = n.status === "UNREAD";
                                    return (
                                        <div
                                            key={n.id}
                                            className={`
                        flex gap-3 p-4 rounded-2xl border transition-all duration-200
                        ${isUnread
                                                    ? "bg-blue-50/60 border-blue-100 shadow-sm"
                                                    : "bg-white border-slate-100 hover:border-slate-200"
                                                }
                      `}
                                            style={{ animationDelay: `${idx * 0.04}s` }}
                                        >
                                            {/* TYPE ICON */}
                                            <div className={`shrink-0 w-9 h-9 rounded-xl ${style.bg} ${style.text} flex items-center justify-center mt-0.5`}>
                                                {style.icon}
                                            </div>

                                            {/* CONTENT */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 mb-1">
                                                    <h4 className={`text-sm font-black leading-tight truncate ${isUnread ? "text-slate-800" : "text-slate-600"}`}>
                                                        {n.title}
                                                    </h4>
                                                    <span className="shrink-0 text-[10px] font-bold text-slate-400 flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-lg whitespace-nowrap">
                                                        <FiClock size={9} />
                                                        {formatDateTime(n.created_at)}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                                    {n.message}
                                                </p>
                                                {isUnread && (
                                                    <div className={`mt-1.5 w-1.5 h-1.5 rounded-full ${style.dot} inline-block shadow-[0_0_6px_rgba(37,99,235,0.5)]`} />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* FOOTER ACTIONS */}
                        {notifications.length > 0 && (
                            <div className="px-4 py-4 border-t border-slate-100 bg-slate-50/50 flex gap-3 shrink-0">
                                <button
                                    onClick={handleClearAll}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all"
                                >
                                    <FiTrash2 size={14} /> Clear All
                                </button>
                                <button
                                    onClick={handleMarkAllRead}
                                    disabled={unread === 0}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-200/60 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <FiCheckCircle size={14} /> Mark Read
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}

            <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slideDown {
          animation: slideDown 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
        </div>
    );
};

export default NotificationPanel;
