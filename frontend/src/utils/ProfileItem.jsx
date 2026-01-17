const ProfileItem = ({ icon, label, value, capitalize }) => (
  <div className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
    <div className="mt-1">{icon}</div>

    <div className="min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p
        className={`text-sm font-semibold text-gray-800 truncate ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value || "Not Available"}
      </p>
    </div>
  </div>
);

export default ProfileItem;