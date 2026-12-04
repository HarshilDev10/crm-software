<<<<<<< HEAD
import DashboardLayout from "../layout/DashboardLayout";

// Keep AdminLayout as a thin wrapper so existing routes continue working seamlessly
const AdminLayout = ({ children }) => {
  return <DashboardLayout>{children}</DashboardLayout>;
=======
import AdminSidebar from "./AdminSidebar";

const AdminLayout = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 h-screen overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-6 pt-20 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  );
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
};

export default AdminLayout;
