import Header from "../Header";
import UserSidebar from "./UserSidebar";

const AdminLayout = ({ children }) => {
  return (
<div className="flex min-h-screen bg-gray-50">
      <UserSidebar/>

      <div className=" w-full bg-gray-50">
        <Header/>

<main className="flex-1 overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>
      </div>
    </div>
  );
};

export default AdminLayout;
