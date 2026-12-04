import NotificationPanel from "./ui/NotificationPanel";

const Header = () => {
  return (
    <div className="flex justify-end items-center h-16 px-6 border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-30">
      <NotificationPanel />
    </div>
  );
};

export default Header;
