import React from "react";

const ProfileItem = ({ icon, label, value, capitalize, color = "blue" }) => (
  <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100/50 hover:bg-white hover:shadow-md transition-all duration-300 group">
    <div className={`mt-0.5 p-2 rounded-xl bg-${color}-50 text-${color}-600 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
      <p
        className={`text-sm font-bold text-slate-700 truncate ${capitalize ? "capitalize" : ""
          }`}
      >
        {value || "Not Assigned"}
      </p>
    </div>
  </div>
);

export default ProfileItem;