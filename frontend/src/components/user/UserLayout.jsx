import DashboardLayout from "../layout/DashboardLayout";

// Keep UserLayout as a thin wrapper so existing routes continue working seamlessly
const UserLayout = ({ children }) => {
  return <DashboardLayout>{children}</DashboardLayout>;
};

export default UserLayout;
