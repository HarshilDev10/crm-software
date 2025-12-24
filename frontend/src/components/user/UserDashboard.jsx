import UserSidebar from "./UserSidebar";

const UserDashboard = () => {
  return (
    <div className="flex">
      <UserSidebar />

      <div className="ml-220px p-20px w-full ">
        <h1>User Dashboard</h1>
        <p>Welcome! View your leads & tasks here.</p>
      </div>
    </div>
  );
};

export default UserDashboard;
