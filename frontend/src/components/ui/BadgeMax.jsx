import React, { useEffect, useState } from "react";
import Stack from "@mui/material/Stack";
import Badge from "@mui/material/Badge";
import { FiMail, FiBell, FiX, FiCheckCircle, FiTrash2, FiClock } from "react-icons/fi";
import axios from "axios";
import toast from "react-hot-toast";

const BadgeMax = () => {
  const [mailCount, setMailCount] = useState(0);
  const [modal, setModal] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get("http://localhost:5000/notifications", { withCredentials: true });
      setNotifications(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchMailCount = async () => {
    try {
      const res = await axios.get("http://localhost:5000/mails", { withCredentials: true });
      setMailCount(res.data.total);
    } catch (err) {
      console.log(err);
    }
  };

  const handleReadStatus = async () => {
    try {
      await axios.put("http://localhost:5000/notifications/read-all", {}, { withCredentials: true });
      fetchMailCount();
      fetchNotifications();
      toast.success("All caught up!");
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleClearAll = async () => {
    try {
      await axios.delete("http://localhost:5000/notifications/clear", { withCredentials: true });
      fetchMailCount();
      fetchNotifications();
      setModal(false);
      toast.success("Notifications cleared");
    } catch (err) {
      toast.error("Failed to clear notifications");
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  useEffect(() => {
    fetchMailCount();
    fetchNotifications();
    const interval = setInterval(() => {
      fetchMailCount();
      fetchNotifications();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      <div
        onClick={() => setModal(true)}
        className="relative p-2.5 bg-blue-50 text-blue-600 rounded-2xl cursor-pointer hover:bg-blue-600 hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm group"
      >
        <FiBell size={22} className="group-hover:rotate-12 transition-transform" />
        {mailCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white animate-bounce">
            {mailCount > 9 ? "9+" : mailCount}
          </span>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center sm:justify-end p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
            onClick={() => setModal(false)}
          ></div>

          <div className="bg-white w-full h-full sm:w-[450px] sm:h-[calc(100vh-2rem)] sm:rounded-[2.5rem] shadow-2xl flex flex-col relative z-10 overflow-hidden animate-slideInRight">
            {/* HEADER */}
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 backdrop-blur-md">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-wide">Notifications</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Updates & Alerts</p>
                </div>
                <button
                  onClick={() => setModal(false)}
                  className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-all rounded-xl"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto px-6 py-8 space-y-4 custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-40 py-20">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <FiBell size={40} className="text-slate-400" />
                  </div>
                  <p className="font-bold text-slate-500 uppercase tracking-widest text-sm">All Clear!</p>
                  <p className="text-xs text-slate-400 mt-2">No new notifications at the moment.</p>
                </div>
              ) : (
                notifications.map((n, idx) => (
                  <div
                    key={n.id}
                    className={`group p-5 rounded-3xl border transition-all duration-300 animate-fadeInUp
                      ${n.status === "UNREAD"
                        ? "bg-blue-50/50 border-blue-100 shadow-sm"
                        : "bg-white border-slate-100 hover:border-blue-100"}
                    `}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="flex gap-4">
                      <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${n.status === "UNREAD" ? "bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" : "bg-slate-200"}`} />
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-4 mb-2">
                          <h4 className={`text-sm font-black leading-tight ${n.status === "UNREAD" ? "text-slate-800" : "text-slate-600"}`}>
                            {n.title}
                          </h4>
                          <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap bg-slate-50 px-2 py-1 rounded-lg flex items-center gap-1">
                            <FiClock size={10} /> {formatDateTime(n.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* ACTIONS */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-4">
              <button
                onClick={handleClearAll}
                disabled={notifications.length === 0}
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all disabled:opacity-40"
              >
                <FiTrash2 size={16} /> Clear All
              </button>
              <button
                onClick={handleReadStatus}
                disabled={notifications.length === 0}
                className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all disabled:opacity-40"
              >
                <FiCheckCircle size={16} /> Mark Read
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slideInRight {
          animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default BadgeMax;
