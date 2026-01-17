import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit, FiEye, FiSearch, FiTrash } from "react-icons/fi";
import api from "../../utils/RoutingApi";

const TasksTable = () => {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter,setStatusFilter] = useState("all");
  const [priorityFilter,setPriorityFilter] = useState("all");
  const [viewTasks,setViewTasks] = useState(null);
  const [taskViewModal,setTaskViewModal] = useState(false);
  const [statusValue , setStatusValue] = useState("");
  const [editTask,setEditTask] = useState(null);
  const [updateTaskModal,setUpdateTaskModal] = useState(false)

  const fetchTasks = async () => {
  try {
    const response = await api.get(`/user/tasks`);
    setTasks(Array.isArray(response.data) ? response.data : []);
  } catch (err) {
    console.log("Error Loading Task Data!", err);
    setTasks([]);
  }
};



  const updateTaskStatus = async () => {
  try {
    await api.put(`/tasks/status/${editTask.id}`, {
      status: statusValue
    });

    toast.success("Status Updated!");

    setUpdateTaskModal(false);
    fetchTasks();  // Refresh list
    handleView(editTask.id); // Refresh modal data
  } catch (err) {
    console.log(err);
    toast.error("Failed to update status");
  }
};
const handleView = async (id) => {
  if (!id) return;

  try {
    setViewTasks(null);
    const res = await api.get(`/tasks/view/${id}`);
    setViewTasks(res.data);
    setTaskViewModal(true);
  } catch (err) {
    console.log(err);
    toast.error("Failed to load task details");
  }
};



  const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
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


const filteredTasks = tasks.filter((item) => {
  const matchesSearch = (item.title || "").toLowerCase().includes(searchTerm.toLowerCase())

  const matchesStatus = statusFilter === "all" ? true : item.status === statusFilter;

    const matchesPriority = priorityFilter === "all" ? true : item.priority === priorityFilter;


  return matchesSearch && matchesStatus && matchesPriority;
})

  useEffect(() => {
  fetchTasks();
  }, []);

  return (
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 pb-24">


      {/* TITLE */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
  My Tasks
</h1>

        <p className="text-gray-500 mt-1">
          Track and manage your assigned tasks efficiently.
        </p>
      </div>

      {/* SEARCH + FILTERS */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">


        {/* SEARCH */}
        <div className="relative w-full sm:w-80">

          <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
          <input
            type="search"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-2xl bg-white shadow-sm
                       hover:shadow-md transition"
          />
        </div>

        {/* FILTERS */}
        <div className="flex gap-3">

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white shadow-md"
          >
            <option value="all">All Status</option>
            <option value="TO_DO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white shadow-md"
          >
            <option value="all">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

        </div>
      </div>

{/* MOBILE VIEW CARD */}
<div className="md:hidden space-y-4 pb-24">


{filteredTasks.map((item) => (
  <div
    key={item.id}
    className="bg-white md:hidden rounded-2xl border border-gray-100 shadow-sm p-4 mt-4"
  >
    {/* Header */}
    <div className="flex justify-between items-start">
      <div>
        <p className="font-semibold text-gray-800 text-base">
          {item.title}
        </p>
        <p className="text-xs text-gray-400">
          Task ID: {item.id}
        </p>
      </div>

      
      <p className="p-4 flex gap-3 justify-center">
                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-medium 
                                        ${
                                          item.status === "COMPLETED"
                                            ? "bg-green-100 text-green-700"
                                            : item.status === "PENDING"
                                            ? "bg-red-100 text-red-700"
                                            : item.status === "IN_PROGRESS"
                                            ? "bg-yellow-100 text-yellow-700"
                                            : "bg-blue-100 text-blue-700"
                                          }`}
                                    >
                                      {item.status}
                                    </span>
                                    {
                    item.status !== "COMPLETED"
                      ? <button
  onClick={() => {
    setEditTask(item);
    setStatusValue(item.status);
    setUpdateTaskModal(true);
  }}
>
  <FiEdit className="text-blue-700" />
</button>

                      : <span></span>
                  }
                  
                                    
                                  </p>
    </div>

    {/* Description */}
    {item.description && (
      <p className="text-sm text-gray-500 mt-2 line-clamp-2">
        {item.description}
      </p>
    )}

    {/* Divider */}
    <div className="border-t border-gray-100 my-3" />

    {/* Meta Info */}
    <div className="grid grid-cols-2 gap-3 text-sm">
      <div>
        <p className="text-xs text-gray-400">Priority</p>
        <p
          className={`font-medium ${
            item.priority === "High"
            ? "text-red-500"
              : item.priority === "Medium"
              ? "text-yellow-500"
              : "text-green-500"
          }`}
        >
          {item.priority}
        </p>
      </div>

      <div>
        <p className="text-xs text-gray-400">Due Date</p>
        <p className="font-medium text-gray-700">
          {formatDate(item.due_date)}
        </p>
      </div>
    </div>
  </div>
))}
</div>


      {/* TABLE CARD DESKTOP */}
<div className="mt-10 hidden md:block bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

        <table className="w-full">
          <thead className="bg-gray-100 text-gray-700 text-sm">
            <tr className="text-center">
              <th className="p-4">Task ID</th>
              <th className="p-4">Title</th>
              <th className="p-4">Description</th>
              <th className="p-4">Status</th>
              <th className="p-4">Priority</th>
              <th className="p-4">Due Date</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-6 text-gray-500">
                  No tasks found
                </td>
              </tr>
            ) : (
              filteredTasks.map((task, index) => (
                <tr
                  key={task.id}
                  className={`
                    text-center text-sm transition
                    ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    hover:bg-gray-100
                  `}
                >
                  <td className="p-4">{task.id}</td>

                  <td className="p-4 font-medium text-gray-800">
                    {task.title}
                  </td>

                  <td className="p-4 max-w-[220px] truncate">
                    {task.description}
                  </td>

                  {/* STATUS BADGE */}
                                  <td className="p-4 flex gap-3 justify-center">
                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-medium 
                                        ${
                                          task.status === "COMPLETED"
                                            ? "bg-green-100 text-green-700"
                                            : task.status === "PENDING"
                                            ? "bg-red-100 text-red-700"
                                            : task.status === "IN_PROGRESS"
                                            ? "bg-yellow-100 text-yellow-700"
                                            : "bg-blue-100 text-blue-700"
                                        }`}
                                    >
                                      {task.status}
                                    </span>
                                    {
                    task.status !== "COMPLETED"
                      ? <button
  onClick={() => {
    setEditTask(task);
    setStatusValue(task.status);
    setUpdateTaskModal(true);
  }}
>
  <FiEdit className="text-blue-700" />
</button>

                      : <span></span>
                  }
                  
                                    
                                  </td>

                  {/* PRIORITY BADGE */}
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold
                        ${
                          task.priority === "HIGH"
                            ? "bg-red-100 text-red-700"
                            : task.priority === "MEDIUM"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-200 text-gray-700"
                        }
                      `}
                    >
                      {task.priority}
                    </span>
                  </td>

                  <td className="p-4">{ formatDate(task.due_date)}</td>
                  <td className="p-4 flex gap-3 justify-center text-blue-600">
                    <button className="p-1 hover:cursor-pointer" onClick={()=>handleView(task.id)}><FiEye></FiEye></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

      </div>
      {updateTaskModal && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

<div className="bg-white w-full max-w-3xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

      {/* Close Button */}
      <button
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
        onClick={() => setUpdateTaskModal(false)}
      >
        ✖
      </button>

      <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
        Update Task Status
      </h2>

      {/* Dropdown */}
      <select
        className="w-full border rounded-lg p-2 shadow-sm text-gray-700"
        value={statusValue}
        onChange={(e) => setStatusValue(e.target.value)}
      >
        <option value="">Select Status</option>
        <option value="IN_PROGRESS">IN PROGRESS</option>
        <option value="COMPLETED">COMPLETED</option>
      </select>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mt-5">
        <button
          className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          onClick={() => setUpdateTaskModal(false)}
        >
          Cancel
        </button>

        <button
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          onClick={updateTaskStatus}
        >
          Update
        </button>
      </div>

    </div>

  </div>
)}
      {taskViewModal && viewTasks && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

<div className="bg-white w-full max-w-3xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

      {/* Close Button */}
      <button
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl"
        onClick={() => setTaskViewModal(false)}
      >
        ✖
      </button>

      {/* TOP ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Task ID</p>
          <p className="text-lg font-semibold">{viewTasks.id}</p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Title</p>
          <p className="text-lg font-semibold">{viewTasks.title}</p>
        </div>

        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Assigned To</p>
          <p className="text-lg font-semibold">
            {viewTasks.assigned_to}
          </p>
        </div>

      </div>

      {/* DETAILS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* STATUS */}
        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Status</p>
          <span
            className={`text-sm font-semibold px-2 py-1 inline-block rounded-full mt-1
              ${
                viewTasks.status === "COMPLETED"
                  ? "bg-green-100 text-green-700"
                  : viewTasks.status === "IN_PROGRESS"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-blue-100 text-blue-700"
              }`}
          >
            {viewTasks.status}
          </span>
        </div>

        {/* PRIORITY */}
        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Priority</p>
          <span
            className={`text-sm font-semibold px-2 py-1 inline-block rounded-full mt-1
              ${
                viewTasks.priority === "HIGH"
                  ? "bg-red-100 text-red-700"
                  : viewTasks.priority === "MEDIUM"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-gray-200 text-gray-700"
              }`}
          >
            {viewTasks.priority}
          </span>
        </div>

        {/* DUE DATE */}
        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Due Date</p>
          <p className="text-base font-semibold">
            {formatDate(viewTasks.due_date)}
          </p>
        </div>

        {/* CREATED */}
        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Created</p>
          <p className="text-base font-semibold">
            {formatDateTime(viewTasks.created_at)}
          </p>
        </div>

        {/* UPDATED */}
        <div className="p-3 shadow-md rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Updated</p>
          <p className="text-base font-semibold">
            {formatDateTime(viewTasks.updated_at)}
          </p>
        </div>

      </div>

      {/* DESCRIPTION */}
      <div className="mt-6 p-5 bg-gray-50 shadow-md rounded-xl min-h-[170px]">
        <h3 className="text-lg font-bold mb-2">Description</h3>
        <p className="text-gray-700 text-sm leading-relaxed">
          {viewTasks.description}
        </p>
      </div>

      {/* STATUS FOOTER */}
      <div className="flex justify-center gap-4 mt-6">

        {viewTasks.status === "COMPLETED" && (
          <button
            className="px-10 py-2 rounded-lg tracking-widest bg-green-100 text-green-700 shadow-md text-xl cursor-default"
          >
            COMPLETED
          </button>
        )}

        {viewTasks.status === "PENDING" && (
          <button
            className="px-10 py-2 rounded-lg tracking-widest bg-blue-100 text-blue-700 shadow-md text-xl cursor-default"
          >
            PENDING
          </button>
        )}

        {viewTasks.status === "IN_PROGRESS" && (
          <button
            className="px-10 py-2 rounded-lg tracking-widest bg-yellow-100 text-yellow-700 shadow-md text-xl cursor-default"
          >
            IN PROGRESS
          </button>
        )}

      </div>

    </div>
  </div>
)}

    </div>
  );
};

export default TasksTable;
