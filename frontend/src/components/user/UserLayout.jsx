import Header from "../Header";
import UserSidebar from "./UserSidebar";

const UserLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-x-hidden">
      <UserSidebar/>

      <div className="flex-1 min-w-0 bg-gray-50 flex flex-col">
        <Header/>

        <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden custom-scrollbar">
          <div className="px-4 sm:px-6 lg:px-8 py-6 page-transition">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
