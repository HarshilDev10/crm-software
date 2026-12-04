<<<<<<< HEAD
export { default } from "../common/Badge";
=======
const Badge = ({ children, color = "blue", variant = "solid" }) => {
  const baseStyles = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all duration-300";

  const themes = {
    blue: {
      solid: "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200",
      glass: "bg-blue-50/50 text-blue-600 border-blue-100 backdrop-blur-sm",
      outline: "bg-transparent text-blue-600 border-blue-200"
    },
    emerald: {
      solid: "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-200",
      glass: "bg-emerald-50/50 text-emerald-600 border-emerald-100 backdrop-blur-sm",
      outline: "bg-transparent text-emerald-600 border-emerald-200"
    },
    rose: {
      solid: "bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-200",
      glass: "bg-rose-50/50 text-rose-600 border-rose-100 backdrop-blur-sm",
      outline: "bg-transparent text-rose-600 border-rose-200"
    },
    amber: {
      solid: "bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-200",
      glass: "bg-amber-50/50 text-amber-600 border-amber-100 backdrop-blur-sm",
      outline: "bg-transparent text-amber-600 border-amber-200"
    },
    slate: {
      solid: "bg-slate-600 text-white border-slate-600 shadow-sm shadow-slate-200",
      glass: "bg-slate-50/50 text-slate-600 border-slate-100 backdrop-blur-sm",
      outline: "bg-transparent text-slate-400 border-slate-200"
    }
  };

  const theme = themes[color] || themes.blue;
  const variantStyle = theme[variant] || theme.solid;

  return (
    <span className={`${baseStyles} ${variantStyle}`}>
      {children}
    </span>
  );
};

export default Badge;
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
