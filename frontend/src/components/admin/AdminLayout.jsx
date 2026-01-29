import AdminSidebar from "../admin/AdminSidebar";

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
};

export default AdminLayout;
