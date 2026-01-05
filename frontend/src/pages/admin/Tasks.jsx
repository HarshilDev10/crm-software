import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiCheckCircle, FiChevronLeft, FiChevronRight, FiClipboard, FiClock, FiEdit, FiTrash } from "react-icons/fi";
import api from "../../utils/RoutingApi";

const Tasks = () => {
    const [totalTasks,setTotalTasks] = useState(0);
    const [completedTasks,setCompletedTasks] = useState(0);
    const [inProgressTasks,setInProgressTasks] = useState(0);
    const [overdueTasks,setOverdueTasks] = useState(0);
    const [todoTasks,setToDoTasks] = useState([]);
    const [inProgressData,setInProgressData] = useState([]);
    const [users,setUsers] = useState([]);
    const [completedTaskData,setCompletedTaskData] = useState([]);
    const [editModal , setEditModal] = useState(false);
    const [editTask,setEditTask] = useState(null);
    
    const [addTask, setAddTask] = useState({
  title: "",
  description: "",
  status: "TO_DO",  
  priority: "LOW", 
  due_date: "",
  assigned_to: ""
});

const openEditModal = (task) => {
  setEditTask(task);
  setEditModal(true);
};


const isOverdue = (dueDate) => {
  if (!dueDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const taskDate = new Date(dueDate);
  taskDate.setHours(0, 0, 0, 0);

  return taskDate < today;
};


//To Do Pagination
const items_per_page = 3;
const [currentPageToDo, setCurrentPageToDo] = useState(1);

const totalPagesToDo = Math.max(
  1,
  Math.ceil(todoTasks.length / items_per_page)
);

useEffect(() => {
  if (todoTasks.length === 0) {
    setCurrentPageToDo(1);
  } else if (currentPageToDo > totalPagesToDo) {
    setCurrentPageToDo(totalPagesToDo);
  }
}, [todoTasks.length, totalPagesToDo]);

const startIndexToDo = (currentPageToDo - 1) * items_per_page;
const endIndexToDo = startIndexToDo + items_per_page;
const paginatedToDo = todoTasks.slice(startIndexToDo, endIndexToDo);


//In Progress Pagination
const [currentPageInProgress, setCurrentPageInProgress] = useState(1);

const totalPagesInProgress = Math.max(
  1,
  Math.ceil(inProgressData.length / items_per_page)
);


useEffect(() => {
  if (inProgressData.length === 0) {
    setCurrentPageInProgress(1);
  } else if (currentPageInProgress > totalPagesInProgress) {
    setCurrentPageInProgress(totalPagesInProgress);
  }
}, [inProgressData.length, totalPagesInProgress]);

const startIndexInProgress = (currentPageInProgress - 1) * items_per_page;
const endIndexInProgress = startIndexInProgress + items_per_page;
const paginatedInProgress = inProgressData.slice(startIndexInProgress, endIndexInProgress);

//Completed Pagination
const [currentPageCompleted, setCurrentPageCompleted] = useState(1);

const totalPagesCompleted = Math.max(
  1,
  Math.ceil(completedTaskData.length / items_per_page)
);


useEffect(() => {
  if (completedTaskData.length === 0) {
    setCurrentPageCompleted(1);
  } else if (currentPageCompleted > totalPagesCompleted) {
    setCurrentPageCompleted(totalPagesCompleted);
  }
}, [completedTaskData.length, totalPagesCompleted]);

const startIndexCompleted = (currentPageCompleted - 1) * items_per_page;
const endIndexCompleted = startIndexCompleted + items_per_page;
const paginatedCompleted = completedTaskData.slice(startIndexCompleted, endIndexCompleted);



    const [modal,setModal] = useState(false);

    const fetchTotalTasks = async() => {
        try{
            const response = await api.get('/tasks/total')
            setTotalTasks(response.data.total)
        } catch(err){
            console.log(err)
        }
    }

    const fetchCompletedTasks = async () => {
        try{
            const response = await api.get('/tasks/completed')
            setCompletedTasks(response.data.completed)
        }catch(err){
            console.log(err)
        }
    }

    const fetchInProgressTasks = async () => {
        try{
            const response = await api.get('/tasks/in_progress')
            setInProgressTasks(response.data.in_progress)
        }catch(err){
            console.log(err)
        }
    }

    const fetchOverdueTasks = async () => {
        try{
            const response = await api.get('/tasks/overdues')
            setOverdueTasks(response.data.overdue)
        }catch(err){
            console.log(err)
        }
    }

    const fetchToDoTasks = async() => {
        try{
            const response = await api.get('/tasks')
            setToDoTasks(response.data)
        }catch(err){
            console.log(err)
        }
    } 

    const fetchInProgressData = async() => {
        try{
            const response = await api.get('/tasks/inProgress')
            setInProgressData(response.data)
        }catch(err){
            console.log(err)
        }
    }

    const fetchCompletedTaskData = async() => {
        try{
            const response = await api.get('/tasks/completedData')
            setCompletedTaskData(response.data)
        }catch(err){
            console.log(err)
        }
    }

    const fetchUsers = async() => {
        try{
            const response = await api.get('/users')
            setUsers(response.data)
        }catch(err){
            console.log(err)
        }
    }

    const handleDelete = async(id) => {
        if(!window.confirm('Are you sure you want to delete?')) return;

        try{
            await api.delete(`/tasks/delete/${id}`)
            toast.success('Task Deleted Successfully!')
            fetchToDoTasks();
            fetchCompletedTaskData();
            fetchInProgressData();
        }catch(err){
            console.log(err)
            toast.error('Failed to delete task!')
        }
    }

    const handleAdd = async(e) => {
        e.preventDefault();
        console.log('Submitting',addTask)
        try{
            await api.post('/tasks/add',{
                title:addTask.title,
                description:addTask.description,
                status:addTask.status,
                priority:addTask.priority,
                due_date:addTask.due_date,
                assigned_to:addTask.assigned_to || null
            })
            setAddTask({
  title: "",
  description: "",
  status: "TO_DO",
  priority: "LOW",
  due_date: "",
  assigned_to: ""
});

            toast.success('Task Added Successfully!')
            setModal(false)
            fetchToDoTasks();
            fetchCompletedTasks();
            fetchOverdueTasks();
            fetchInProgressTasks();
            fetchTotalTasks();
        }catch(err){
            console.log('Failed to add task!',err)
            toast.error('Failed to add a Task!')
        }
    }

    const handleEdit = async(e) => {
      e.preventDefault();

      if(!editTask) return;
      try{
        await api.put(`/tasks/edit/${editTask.id}`,{
          title:editTask.title,
          description:editTask.description,
          status:editTask.status,
          priority:editTask.priority,
          due_date:editTask.due_date,
          assigned_to: editTask.assigned_to || null
        })
        setEditModal(false)
        fetchToDoTasks();
        fetchCompletedTasks();
        fetchInProgressTasks();
        fetchOverdueTasks();
        fetchCompletedTaskData();
        fetchInProgressData();
        fetchTotalTasks();
        toast.success('Status Updated Successfully!')
      }catch(err){
        console.log(err)
        toast.error('Error Updating Status!')
      }

    }
    

    const handleChange = (e) =>{
        setAddTask({...addTask,[e.target.name]:e.target.value})
    }

    const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

    useEffect(()=>{
        fetchTotalTasks();
        fetchCompletedTasks();
        fetchInProgressTasks();
        fetchOverdueTasks();
        fetchToDoTasks();
        fetchInProgressData();
        fetchCompletedTaskData();
        fetchUsers();
    },[]);


    return (
  <div className="p-8 w-full bg-gray-50">

    {/* PAGE HEADER */}
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-800">Tasks</h1>
        <p className="text-gray-500">Manage and track your tasks efficiently.</p>
      </div>
    </div>

    <div className="">
            <button
        onClick={() => setModal(true)}
        className="px-5 py-2 mb-10 bg-blue-100 text-blue-600 rounded-xl shadow-md hover:bg-blue-600 hover:text-white hover:cursor-pointer transition flex items-center gap-2"
      >
        + Add Task
      </button>
    </div>

    {/* SEARCH BAR */}
    {/* <div className="relative w-80 mb-8">
      <input
        type="text"
        placeholder="Search tasks..."
        className="w-full px-4 py-2 rounded-xl shadow-md bg-white focus:ring-2 focus:ring-indigo-300"
      />
    </div> */}

    {/* STATS CARDS */}
{/* STATS CARDS */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">

  {/* TOTAL TASKS */}
  <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition group border border-gray-200">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-indigo-100 rounded-xl group-hover:bg-indigo-200 transition">
        <FiClipboard size={26} className="text-indigo-600" />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">Total Tasks</p>
        <h2 className="text-3xl font-bold text-gray-800">{totalTasks}</h2>
      </div>
    </div>
  </div>

  {/* IN PROGRESS */}
  <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition group border border-gray-200">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition">
        <FiClock size={26} className="text-blue-600" />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">In Progress</p>
        <h2 className="text-3xl font-bold text-blue-600">{inProgressTasks}</h2>
      </div>
    </div>
  </div>

  {/* COMPLETED */}
  <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition group border border-gray-200">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition">
        <FiCheckCircle size={26} className="text-green-600" />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">Completed</p>
        <h2 className="text-3xl font-bold text-green-600">{completedTasks}</h2>
      </div>
    </div>
  </div>

  {/* OVERDUE */}
  <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition group border border-gray-200">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-red-100 rounded-xl group-hover:bg-red-200 transition">
        <FiAlertTriangle size={26} className="text-red-600" />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">Overdue</p>
        <h2 className="text-3xl font-bold text-red-600">{overdueTasks}</h2>
      </div>
    </div>
  </div>

</div>


    {/* TASK BOARD */}
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

      {/* TO DO */}
      <div className="bg-gray-100 p-5 rounded-xl shadow-sm ">
        <h3 className="font-semibold mb-4 text-gray-700">To Do ({todoTasks.length})</h3>

        {paginatedToDo.map((item) => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-md mb-4  hover:shadow-md transition">

            {/* TITLE + ICONS */}
            <div className="flex justify-between items-center">
              <p className="font-semibold text-gray-900">{item.title}</p>

              <div className="flex gap-3 text-gray-500">
                <button className="hover:text-blue-600">
                  <FiEdit className="text-blue-600" size={18} onClick={()=>openEditModal(item)}/>
                </button>
                <button className="hover:text-red-600">
                  <FiTrash className="text-red-600" size={18} onClick={()=>handleDelete(item.id)}/>
                </button>
              </div>
              
            </div>
            


            <p className="text-gray-500 text-sm mt-1">{item.description}</p>

            <div className="flex justify-between mt-3 text-sm">
              {/* PRIORITY BADGE */}
              <div className="flex gap-2">

              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.priority === "LOW"
                    ? "bg-blue-100 text-blue-700"
                    : item.priority === "MEDIUM"
                    ? "bg-yellow-100 text-yellow-700"
                    : item.priority === "HIGH"
                    ? "bg-red-100 text-red-700"
                    : "bg-red-200 text-red-800 blink"
                }`}
                >
                {item.priority}
              </span>
              {isOverdue(item.due_date) && (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 blink">
        OVERDUE
      </span>
  )}
                  </div>

              <span className="text-gray-400">{formatDate(item.due_date)}</span>
            </div>
          </div>
        ))}
        {paginatedToDo.length > 0 && (
  <div className="flex justify-center items-center gap-4 mt-6">

    {/* LEFT ARROW */}
    <button
      onClick={() =>
        setCurrentPageToDo((p) => Math.max(1, p - 1))
      }
      disabled={currentPageToDo === 1}
      className="p-2 rounded-full border 
                 text-blue-600 
                 disabled:opacity-40 
                 hover:bg-blue-600 hover:text-white 
                 transition hover:cursor-pointer"
      aria-label="Previous page"
    >
      <FiChevronLeft size={22} />
    </button>

    {/* PAGE INDICATOR */}
    <span className="text-blue-600 font-medium">
      {currentPageToDo} / {totalPagesToDo}
    </span>

    {/* RIGHT ARROW */}
    <button
      onClick={() =>
        setCurrentPageToDo((p) =>
          Math.min(totalPagesToDo, p + 1)
        )
      }
      disabled={currentPageToDo === totalPagesToDo}
      className="p-2 rounded-full border 
                 text-blue-600 
                 disabled:opacity-40 
                 hover:bg-blue-600 hover:text-white 
                 transition hover:cursor-pointer"
      aria-label="Next page"
    >
      <FiChevronRight size={22} />
    </button>

  </div>
)}

      </div>

      {/* IN PROGRESS */}
      
      <div className="bg-gray-100 p-5 rounded-xl shadow-sm">
        <h3 className="font-semibold mb-4 text-gray-700">In Progress ({inProgressData.length})</h3>

        {paginatedInProgress.map((item) => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-md mb-4  hover:shadow-md transition">

            {/* TITLE + ICONS */}
            <div className="flex justify-between items-center">
              <p className="font-semibold text-gray-900">{item.title}</p>

              <div className="flex gap-3 text-gray-500">
                <button className="hover:text-blue-600">
                  <FiEdit className="text-blue-600" size={18} onClick={()=>openEditModal(item)}/>
                </button>
                <button className="hover:text-red-600">
                  <FiTrash className="text-red-500" size={18} onClick={()=>handleDelete(item.id)} />
                </button>
              </div>
            </div>

            <p className="text-gray-500 text-sm mt-1">{item.description}</p>

            <div className="flex justify-between mt-3 text-sm">
                <div className="flex gap-2">

              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.priority === "LOW"
                    ? "bg-blue-100 text-blue-700"
                    : item.priority === "MEDIUM"
                    ? "bg-yellow-100 text-yellow-700"
                    : item.priority === "HIGH"
                    ? "bg-red-100 text-red-700"
                    : "bg-red-200 text-red-800 blink"
                }`}
                >
                {item.priority}
              </span>
                  </div>

              <span className="text-gray-400">{formatDate(item.due_date)}</span>
            </div>
          </div>
          
        ))}
        {paginatedInProgress.length > 0 && (
  <div className="flex justify-center items-center gap-4 mt-6">

    {/* LEFT ARROW */}
    <button
      onClick={() =>
        setCurrentPageInProgress((p) => Math.max(1, p - 1))
      }
      disabled={currentPageInProgress === 1}
      className="p-2 rounded-full border 
                 text-blue-600 
                 disabled:opacity-40 
                 hover:bg-blue-600 hover:text-white 
                 transition hover:cursor-pointer"
      aria-label="Previous page"
    >
      <FiChevronLeft size={22} />
    </button>

    {/* PAGE INDICATOR */}
    <span className="text-blue-600 font-medium">
      {currentPageInProgress} / {totalPagesInProgress}
    </span>

    {/* RIGHT ARROW */}
    <button
      onClick={() =>
        setCurrentPageInProgress((p) =>
          Math.min(totalPagesInProgress, p + 1)
        )
      }
      disabled={currentPageInProgress === totalPagesInProgress}
      className="p-2 rounded-full border 
                 text-blue-600 
                 disabled:opacity-40 
                 hover:bg-blue-600 hover:text-white 
                 transition hover:cursor-pointer"
      aria-label="Next page"
    >
      <FiChevronRight size={22} />
    </button>

  </div>
)}

      </div>
      

      {/* COMPLETED */}
      <div className="bg-gray-100 p-5 rounded-xl shadow-sm">
        <h3 className="font-semibold mb-4 text-gray-700">Completed ({completedTaskData.length})</h3>

        {paginatedCompleted.map((item) => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-md mb-4  hover:shadow-md transition">

            {/* TITLE + ICONS */}
            <div className="flex justify-between items-center">
              <p className="font-semibold text-gray-900">{item.title}</p>

              <div className="flex gap-3 text-gray-500">
                <button className="hover:text-blue-600">
                  <FiEdit className="text-blue-600" size={18} onClick={()=>openEditModal(item)}/>
                </button>
                <button className="hover:text-red-600" onClick={()=>handleDelete(item.id)}>
                  <FiTrash className="text-red-600" size={18} onClick={()=>handleDelete(item.id)} />
                </button>
              </div>
            </div>

            <p className="text-gray-500 text-sm mt-1">{item.description}</p>

            <div className="flex justify-between mt-3 text-sm">
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                {item.status}
              </span>
              <span className="text-gray-400">{formatDate(item.due_date)}</span>
            </div>
          </div>
        ))}
        {paginatedCompleted.length > 0 && (
  <div className="flex justify-center items-center gap-4 mt-6">

    {/* LEFT ARROW */}
    <button
      onClick={() =>
        setCurrentPageCompleted((p) => Math.max(1, p - 1))
      }
      disabled={currentPageCompleted === 1}
      className="p-2 rounded-full border 
                 text-blue-600 
                 disabled:opacity-40 
                 hover:bg-blue-600 hover:text-white 
                 transition hover:cursor-pointer"
      aria-label="Previous page"
    >
      <FiChevronLeft size={22} />
    </button>

    {/* PAGE INDICATOR */}
    <span className="text-blue-600 font-medium">
      {currentPageCompleted} / {totalPagesCompleted}
    </span>

    {/* RIGHT ARROW */}
    <button
      onClick={() =>
        setCurrentPageCompleted((p) =>
          Math.min(totalPagesCompleted, p + 1)
        )
      }
      disabled={currentPageCompleted === totalPagesCompleted}
      className="p-2 rounded-full border 
                 text-blue-600 
                 disabled:opacity-40 
                 hover:bg-blue-600 hover:text-white 
                 transition hover:cursor-pointer"
      aria-label="Next page"
    >
      <FiChevronRight size={22} />
    </button>

  </div>
)}

      </div>
      
    </div>

    {modal && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

    <div className="bg-white w-[450px] rounded-2xl p-6 shadow-xl border border-gray-200 relative">

      {/* CLOSE BUTTON */}
      <button
        className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700"
        onClick={() => setModal(false)}
      >
        ✖
      </button>

      {/* TITLE */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Add New Task</h2>

      {/* FORM */}
      <form className="space-y-4" onSubmit={handleAdd}>

        {/* TASK TITLE */}
        <div>
          <label className="text-sm font-medium text-gray-700">Task Title</label>
          <input
            type="text"
            name="title"
            placeholder="Enter task title"
            value={addTask.title}
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md
                       focus:ring-2 focus:ring-blue-300"
                       onChange={handleChange}
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            rows="3"
            name="description"
            placeholder="Describe the task..."
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md resize-none
                       focus:ring-2 focus:ring-blue-300"
                       onChange={handleChange}
                       value={addTask.description}
          ></textarea>
        </div>

        {/* STATUS */}
        <div>
          <label className="text-sm font-medium text-gray-700">Status</label>
          <select
          value={addTask.status}
            className="w-full mt-1 px-4 py-2 rounded-xl bg-white shadow-md
                       focus:ring-2 focus:ring-blue-300 text-gray-700"
                       onChange={handleChange}
                       name="status"
          >
            <option value="">Select Status</option>
            <option value='TO_DO'>TO_DO</option>
            <option value='IN_PROGRESS'>IN_PROGRESS</option>
            <option value='COMPLETED'>COMPLETED</option>
          </select>
        </div>

        {/* PRIORITY */}
        <div>
          <label className="text-sm font-medium text-gray-700">Priority</label>
          <select
          value={addTask.priority}
            className="w-full mt-1 px-4 py-2 rounded-xl bg-white shadow-md
                       focus:ring-2 focus:ring-blue-300 text-gray-700"
                       onChange={handleChange}
                       name="priority"
          >
            <option value="">Select Priority</option>
            <option value='LOW'>LOW</option>
            <option value='MEDIUM' >MEDIUM</option>
            <option value='HIGH' >HIGH</option>
            <option value='URGENT' >URGENT</option>
          </select>
        </div>

        {/* DUE DATE */}
        <div>
          <label className="text-sm font-medium text-gray-700">Due Date</label>
          <input
            type="date"
            value={addTask.due_date}
            name="due_date"
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md text-gray-700
                       focus:ring-2 focus:ring-blue-300"
                       onChange={handleChange}
          />
        </div>

        {/* ASSIGN USER */}
        <div>
          <label className="text-sm font-medium text-gray-700">Assign To</label>

                <select
                name="assigned_to"
                className="w-full mt-1 px-4 py-2 rounded-xl bg-white text-gray-700 shadow-md
                focus:ring-2 focus:ring-blue-300"
                onChange={handleChange}
                value={addTask.assigned_to}
                >
            <option value="">Select User</option>
                {users.filter((item) => item.role === 'user').map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
        ))}

          </select>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setModal(false)}
            className="px-4 py-2 rounded-xl shadow-md text-red-700 bg-red-100 hover:bg-red-700 hover:text-white hover:cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl hover:text-white hover:bg-blue-700 shadow hover:cursor-pointer"
          >
            Save Task
          </button>
        </div>

      </form>

    </div>
  </div>
)}
{editModal && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

    <div className="bg-white w-[450px] rounded-2xl p-6 shadow-xl border border-gray-200 relative">

      {/* CLOSE BUTTON */}
      <button
        className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700"
        onClick={() => setEditModal(false)}
      >
        ✖
      </button>

      {/* TITLE */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Edit Task</h2>

      {/* FORM */}
      <form className="space-y-4" onSubmit={handleEdit}>

        {/* TASK TITLE */}
        <div>
          <label className="text-sm font-medium text-gray-700">Task Title</label>
          <input
            type="text"
            name="title"
            placeholder="Enter task title"
            value={editTask?.title || ""}
            onChange={(e)=>setEditTask({...editTask, title:e.target.value})}
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md
                       focus:ring-2 focus:ring-blue-300"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            rows="3"
            name="description"
            value={editTask?.description || ""}
            onChange={(e)=>setEditTask({...editTask, description:e.target.value})}
            placeholder="Describe the task..."
            className="w-full mt-1 px-4 py-2 rounded-xl shadow-md resize-none
                       focus:ring-2 focus:ring-blue-300"
          ></textarea>
        </div>

        {/* STATUS */}
        <div>
          <label className="text-sm font-medium text-gray-700">Status</label>
          <select
          value={editTask?.status || ""}
            className="w-full mt-1 px-4 py-2 rounded-xl bg-white shadow-md
                       focus:ring-2 focus:ring-blue-300 text-gray-700"
            onChange={(e)=>setEditTask({...editTask, status:e.target.value})}
                       name="status"
          >
            <option value="">Select Status</option>
            <option value='TO_DO'>TO_DO</option>
            <option value='IN_PROGRESS'>IN_PROGRESS</option>
            <option value='COMPLETED'>COMPLETED</option>
          </select>
        </div>

        {/* PRIORITY */}
        <div>
          <label className="text-sm font-medium text-gray-700">Priority</label>
          <select
          value={editTask?.priority || ""}
            onChange={(e)=>setEditTask({...editTask, priority:e.target.value})}
            className="w-full mt-1 px-4 py-2 rounded-xl bg-white shadow-md
                       focus:ring-2 focus:ring-blue-300 text-gray-700"
                       name="priority"
          >
            <option value="">Select Priority</option>
            <option value='LOW'>LOW</option>
            <option value='MEDIUM' >MEDIUM</option>
            <option value='HIGH' >HIGH</option>
            <option value='URGENT' >URGENT</option>
          </select>
        </div>

        {/* ASSIGN USER */}
        <div>
          <label className="text-sm font-medium text-gray-700">Assign To</label>
                <select
                name="assigned_to"
                value={editTask?.assigned_to || ""}
            onChange={(e)=>setEditTask({...editTask, assigned_to:e.target.value})}
                className="w-full mt-1 px-4 py-2 rounded-xl bg-white text-gray-700 shadow-md
                focus:ring-2 focus:ring-blue-300"
                >
            <option value="">Select User</option>
                {users.filter((item) => item.role === 'user').map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
        ))}

          </select>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setEditModal(false)}
            className="px-4 py-2 rounded-xl shadow-md text-red-700 bg-red-100 hover:bg-red-700 hover:text-white hover:cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl hover:text-white hover:bg-blue-700 shadow hover:cursor-pointer"
          >
            Save Task
          </button>
        </div>

      </form>

    </div>
  </div>
)}
  </div>
);

};

export default Tasks;
