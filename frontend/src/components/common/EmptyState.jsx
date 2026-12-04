import { FiInbox } from "react-icons/fi";

// Clean placeholder when a table or list has no matching records
const EmptyState = ({ title = "No records found", description = "Nothing to display right now.", icon = FiInbox }) => {
  const IconComponent = icon;
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white rounded-2xl border border-dashed border-slate-200">
      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
        <IconComponent size={24} />
      </div>
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
    </div>
  );
};

export default EmptyState;
