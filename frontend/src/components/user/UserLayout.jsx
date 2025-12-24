import Header from "../Header";
import UserSidebar from "./UserSidebar";

const AdminLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen">
      <UserSidebar/>

      <div className=" w-full bg-gray-50">
        <Header/>

        <div className="">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
