<<<<<<< HEAD
import DashboardLayout from "../layout/DashboardLayout";

// Keep UserLayout as a thin wrapper so existing routes continue working seamlessly
const UserLayout = ({ children }) => {
  return <DashboardLayout>{children}</DashboardLayout>;
=======
import Header from "../Header";
import UserSidebar from "./UserSidebar";

const UserLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <UserSidebar />

      <div className="flex-1 flex flex-col min-w-0 bg-gray-50">
        <Header />

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="px-4 sm:px-6 lg:px-8 py-6 pt-20 lg:pt-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
};

export default UserLayout;
