import React, { useEffect, useState } from 'react'
import api from '../../utils/RoutingApi';
import { FiEdit, FiEye, FiSearch } from 'react-icons/fi';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [viewModal, setViewModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [assignModal, setAssignModal] = useState(false);
    const [users,setUsers] = useState([]);
    const [assignedUser, setAssignedUser] = useState("");
    const [searchTerm,setSearchTerm] = useState("");
    // const [openEditModal,setOpenEditModal] = useState(false);
    // const [form , setForm] = useState([]);

    const fetchUsers = async() => {
        try{
            const res = await api.get('/admin/users')
            setUsers(res.data)
        }catch(err){
            console.log(err,'Failed to fetch users!')
            toast.err('Failed to load users!')
        }
    }

    useEffect(()=>{
        if(!assignModal) return;

        fetchUsers();
    },[assignModal])

    // const handleView = async(project) => {
    //     setSelectedProject(project)
    //     setViewModal(true)
    // }

    const fetchProjects = async() => {
        try{
            const response = await api.get('/admin/projects')
            setProjects(response.data);
        }catch(err){
            console.log(err)
        }
    }

    const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const handleAssign = async() => {
    if(!assignedUser) return;

    try{
        await api.put('/admin/projects/assign',{
            project_id: selectedProject.project_id,
            user_id: Number(assignedUser),
        })

        toast.success('Project Assigned Successfully!')
        setAssignModal(false)
        setAssignedUser("")
        fetchProjects();
    }catch (err) {
  console.error("Assign error:", err.response?.data || err.message);
  toast.error("Failed to assign user!");
}
}
const filterProject = projects.filter((item) => {
    const matchesSearch =
      String(item.project_id).includes(searchTerm) ||
      item.project_name?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesSearch
});


    useEffect(()=>{
        fetchProjects();
    },[])

  return (
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-900">
          Projects
        </h1>
        <p className="text-gray-500 mt-1">
          Manage and assign all projects efficiently.
        </p>
      </div>

      {/* FILTERS */}
            <div className="flex flex-col lg:flex-row lg:justify-between gap-4 mb-6">
              <div className="relative w-full sm:max-w-sm">
                <FiSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="search"
                  placeholder="Search by project..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white shadow"
                />
              </div>
              
            </div>
      

      {/* ================= MOBILE CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
        {filterProject.map((item) => (
          <div
            key={item.project_id}
            className="bg-white rounded-xl p-4 shadow-md"
          >
            <div className="flex justify-between items-start">
              <h3 className="font-semibold truncate">
                {item.project_name}
              </h3>

              
            </div>

            <p className="text-sm text-gray-500 mt-1">
              {item.company_name}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Due: {formatDate(item.due_date)}
            </p>

            <div className='mt-2'>
              {item.assigned_to ? (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  {item.assigned_to_name}
                </span>
              ) : (
                <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                  Unassigned
                </span>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              
              <button
                onClick={() => {
                  setSelectedProject(item);
                  setViewModal(true);
                }}
                className="flex-1 bg-gray-100 rounded-lg py-1 text-sm"
              >
                View
              </button>

              {!item.assigned_to && (
                <button
                  onClick={() => {
                    setSelectedProject(item);
                    setAssignModal(true);
                  }}
                  className="flex-1 bg-blue-100 text-blue-600 rounded-lg py-1 text-sm"
                >
                  Assign
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden lg:block bg-white rounded-2xl shadow-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr className="text-center">
              <th className="p-4">ID</th>
              <th className="p-4">Project</th>
              <th className="p-4">Company</th>
              <th className="p-4">Assigned</th>
              <th className="p-4">Due Date</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filterProject.map((item, index) => (
              <tr
                key={item.project_id}
                className={`text-center hover:bg-gray-50 ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                <td className="p-4">{item.project_id}</td>
                <td className="p-4">{item.project_name}</td>
                <td className="p-4">{item.company_name}</td>
                <td className="p-4">
                  {item.assigned_to ? (
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                      {item.assigned_to_name}
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedProject(item);
                        setAssignModal(true);
                      }}
                      className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs"
                    >
                      Assign
                    </button>
                  )}
                </td>
                <td className="p-4">{formatDate(item.due_date)}</td>
                <td className="p-4 flex justify-center gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-full">
                    <FiEdit size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedProject(item);
                      setViewModal(true);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <FiEye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= VIEW MODAL ================= */}
      {viewModal && selectedProject && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white max-w-2xl w-full rounded-xl p-6 mx-4">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-semibold">Project Details</h2>
              <button onClick={() => setViewModal(false)}>
                <FiX size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Project</p>
                <p className="font-medium">{selectedProject.project_name}</p>
              </div>
              <div>
                <p className="text-gray-500">Company</p>
                <p className="font-medium">{selectedProject.company_name}</p>
              </div>
              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-medium">{selectedProject.email}</p>
              </div>
              <div>
                <p className="text-gray-500">Phone</p>
                <p className="font-medium">{selectedProject.phone}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-500">Description</p>
                <p className="mt-1">{selectedProject.description}</p>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setViewModal(false)}
                className="px-5 py-2 bg-gray-200 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ASSIGN MODAL ================= */}
      {assignModal && selectedProject && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white max-w-md w-full rounded-xl p-6 mx-4">
            <div className="flex justify-between mb-4">
              <h2 className="text-lg font-semibold">Assign Project</h2>
              <button onClick={() => setAssignModal(false)}>
                <FiX size={18} />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-2">
              {selectedProject.project_name}
            </p>

            <select
              value={assignedUser}
              onChange={(e) => setAssignedUser(e.target.value)}
              className="w-full border rounded-lg p-2"
            >
              <option value="">Select User</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setAssignModal(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!assignedUser}
                onClick={handleAssign}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-40"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects
