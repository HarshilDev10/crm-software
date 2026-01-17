import Stack from "@mui/material/Stack";
import Badge from "@mui/material/Badge";
import MailIcon from "@mui/icons-material/Mail";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FiTrash } from "react-icons/fi";

const BadgeMax = () => {
  const [mailCount, setMailCount] = useState(0);
  const [modal, setModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const items_per_page = 2;
  const [currentPage, setCurrentPage] = useState(1);
  
  const totalPages = Math.max(
    1,
    Math.ceil(notifications.length / items_per_page)
  );

  useEffect(() => {
    if (notifications.length === 0) {
      setCurrentPage(1);
    } else if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [notifications.length, totalPages]);
  
 
  const startIndex = (currentPage - 1) * items_per_page;
const endIndex = startIndex + items_per_page;
const paginatedNotifications = notifications.slice(startIndex, endIndex);

  const handleReadStatus = async () => {
  try {
    await axios.put(
      "http://localhost:5000/notifications/read-all",
      {},
      { withCredentials: true }
    );

    fetchMailCount();
    fetchNotifications();
    toast.success("All notifications marked as read");
  } catch (err) {
    console.log(err)
    toast.error("Failed to update status");
  }
};


const handleClearAll = async () => {
  try {
    await axios.delete(
      "http://localhost:5000/notifications/clear",
      { withCredentials: true }
    );

    fetchMailCount();
    fetchNotifications();
    setModal(false);
    toast.success("All notifications cleared");
  } catch (err) {
    console.log(err)
    toast.error("Failed to clear notifications");
  }
};




  const formatDateTime = (dateString) => {
  if (!dateString) return "-";

  const date = new Date(dateString);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};


  const fetchNotifications = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/notifications",
      { withCredentials: true }
    );
    setNotifications(res.data);
  } catch (err) {
    console.log(err);
  }
};


  const fetchMailCount = async () => {
  try {
    const res = await axios.get(
      "http://localhost:5000/mails",
      { withCredentials: true }
    );
    setMailCount(res.data.total);
  } catch (err) {
    console.log(err);
  }
};


  useEffect(() => {
    fetchMailCount();
    fetchNotifications();

    const interval = setInterval(() => {
    fetchMailCount();
    fetchNotifications();
  }, 5000); 

  return () => clearInterval(interval)
  }, []);

  return (
    <Stack direction="row" spacing={2} alignItems="center">

      <Badge
        badgeContent={mailCount}
        color="primary"
        onClick={() => setModal(true)}
      >
        <MailIcon
          fontSize="large"
          className="text-blue-600 rounded-full p-2 bg-blue-100 hover:cursor-pointer 
            hover:scale-110 hover:bg-blue-200 transition-all duration-200 
            focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full"
          role="button"
          tabIndex={0}
          aria-label={`${mailCount} unread notifications`}
        />
      </Badge>

      {/* MODAL */}
      {modal && (
  <div 
    className="fixed inset-0 flex justify-end bg-black/20 backdrop-blur-sm z-50 modal-backdrop animate-fade-in"
    onClick={(e) => {
      if (e.target === e.currentTarget) setModal(false);
    }}
    role="dialog"
    aria-modal="true"
    aria-labelledby="notifications-modal-title"
  >
    <div className="bg-white w-full max-w-[900px] h-[600px] rounded-2xl shadow-2xl flex flex-col 
      modal-content animate-slide-in-right">

      {/* HEADER */}
      <div className="flex justify-between items-center px-6 py-4 ">
        <div>
          <h2 id="notifications-modal-title" className="text-2xl font-bold text-gray-800">
            Notifications
          </h2>
          <p className="text-sm text-gray-500">
            Stay updated with system messages and requests
          </p>
        </div>

        <button
          onClick={() => setModal(false)}
          className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 
            transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
          aria-label="Close notifications modal"
        >
          Close
        </button>
      </div>

      {/* CONTENT (SCROLLABLE) */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {notifications.length === 0 ? (
          <p className="text-center text-gray-500 py-20">
            No notifications available
          </p>
        ) : (
          paginatedNotifications.map((n) => (
            <div
              key={n.id}
              className={`flex gap-4 p-4 rounded-xl shadow-sm
                ${n.status === "UNREAD"
                  ? "border-blue-200 bg-blue-50"
                  : "bg-white hover:bg-gray-50"}
              `}
            >
              <div
                className={`w-2 rounded-full
                  ${n.status === "UNREAD" ? "bg-blue-600" : "bg-gray-300"}
                `}
              />

              <div className="flex-1">
                <div className="flex justify-between">
                  <h4 className="font-semibold text-gray-800">
                    {n.title}
                  </h4>
                  <span className="text-xs text-gray-500">
                    {formatDateTime(n.created_at)}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mt-1">
                  {n.message}
                </p>
              </div>

              <span
                className={`h-fit px-3 py-1 text-xs rounded-full
                  ${n.status === "UNREAD"
                    ? "bg-red-100 text-red-700"
                    : "bg-green-100 text-green-700"}
                `}
              >
                {n.status}
              </span>
            </div>
          ))
        )}
      </div>

      {/* PAGINATION */}
      {/* {notifications.length > 0 && (
        <div className="flex justify-center items-center gap-4 py-3 ">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border rounded-lg disabled:opacity-40
                       text-blue-600 hover:bg-blue-600 hover:text-white"
          >
            Prev
          </button>

          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() =>
              setCurrentPage((p) => Math.min(totalPages, p + 1))
            }
            disabled={currentPage === totalPages}
            className="px-4 py-2 border rounded-lg disabled:opacity-40
                       text-blue-600 hover:bg-blue-600 hover:text-white"
          >
            Next
          </button>
        </div>
      )} */}

      {/* FOOTER ACTIONS */}
      <div className="flex justify-between px-6 py-4 rounded-2xl bg-gray-50">
        <button
          onClick={handleClearAll}
          disabled={notifications.length === 0}
          className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700
                     disabled:opacity-40 hover:bg-gray-600 hover:text-white"
        >
          Clear All
        </button>

        <button
          onClick={handleReadStatus}
          disabled={notifications.length === 0}
          className="px-4 py-2 rounded-lg bg-blue-100 text-blue-600
                     disabled:opacity-40 hover:bg-blue-600 hover:text-white"
        >
          Mark All as Read
        </button>
      </div>

    </div>
  </div>
)}

    </Stack>
  );
};

export default BadgeMax;
