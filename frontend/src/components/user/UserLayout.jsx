import Header from "../Header";
import UserSidebar from "./UserSidebar";

const AdminLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-x-hidden overflow-y-hidden">
      <UserSidebar />

      <div className="flex-1 min-w-0 bg-gray-50">
        <Header />

        <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden">
          <div className="px-4 sm:px-6 lg:px-8 py-6 pt-20 lg:pt-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
