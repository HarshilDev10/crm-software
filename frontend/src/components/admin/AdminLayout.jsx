import AdminSidebar from "../admin/AdminSidebar";

const AdminLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 lg:ml-auto min-h-screen">
        <div className="w-full h-full px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>
    </div>
  );
};


export default AdminLayout;
