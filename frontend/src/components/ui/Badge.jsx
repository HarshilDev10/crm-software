const Badge = ({ children, color = "blue" }) => {
  const colors = {
    blue: "bg-blue-100 text-blue-700 border border-blue-300",
    green: "bg-green-100 text-green-700 border border-green-300",
    red: "bg-red-100 text-red-700 border border-red-300",
    purple: "bg-purple-100 text-purple-700 border border-purple-300",
    yellow: "bg-yellow-100 text-yellow-700 border border-yellow-300",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
};

export default Badge;
