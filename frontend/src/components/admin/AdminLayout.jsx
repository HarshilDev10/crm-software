import AdminSidebar from "../admin/AdminSidebar";

const AdminLayout = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden custom-scrollbar">
        <div className="px-4 sm:px-6 lg:px-8 py-6 page-transition">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
