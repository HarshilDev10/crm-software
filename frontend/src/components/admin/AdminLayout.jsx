import DashboardLayout from "../layout/DashboardLayout";

// Keep AdminLayout as a thin wrapper so existing routes continue working seamlessly
const AdminLayout = ({ children }) => {
  return <DashboardLayout>{children}</DashboardLayout>;
};

export default AdminLayout;
