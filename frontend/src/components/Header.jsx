// components/Header.jsx

import BadgeMax from "./ui/BadgeMax";

const Header = () => {
  return (
    <header className="flex justify-end items-center h-16 px-4 sm:px-6 bg-white border-b border-gray-200 shadow-sm">
      <BadgeMax />
    </header>
  );
};

export default Header;
