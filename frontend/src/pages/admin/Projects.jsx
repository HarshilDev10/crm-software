import React, { useEffect, useState } from 'react'
import api from '../../utils/RoutingApi';
import { FiEdit, FiEye } from 'react-icons/fi';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [viewModal, setViewModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [assignModal, setAssignModal] = useState(false);
    const [users,setUsers] = useState([]);
    const [assignedUser, setAssignUser] = useState("")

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

    const handleView = async(project) => {
        setSelectedProject(project)
        setViewModal(true)
    }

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
        setAssignUser("")
        fetchProjects();
    }catch (err) {
  console.error("Assign error:", err.response?.data || err.message);
  toast.error("Failed to assign user!");
}


}

    useEffect(()=>{
        fetchProjects();
    },[])

  return (
    <div className="p-8 w-full bg-gray-50 text-gray-900">

      {/* TITLE */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Projects</h1>
        <p className="text-gray-500 mt-1">Manage and assign all projects efficiently.</p>
      </div>

      {/* SEARCH + ACTION BUTTONS */}   
      <div className="flex justify-between items-center flex-wrap gap-4">
        <input type='search' className='border-gray-200 shadow-md bg-white rounded-2xl p-2' placeholder='Search projects ...'></input>

        <div>
            <button className='border-blue-600 text-blue-600 bg-blue-100 px-2 py-2 hover:cursor-pointer hover:bg-blue-600 hover:text-white transition-all rounded-lg'>+ Add New Project</button>
        </div>
        </div> 

        <div className="mt-10 bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">

        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 text-sm">
            <tr className="text-center">
              <th className="p-4 font-semibold">Project ID</th>
              <th className="p-4 font-semibold">Project Name</th>
              <th className="p-4 font-semibold">Description</th>
              <th className="p-4 font-semibold">Company Name</th>
              <th className="p-4 font-semibold">Phone</th>
              <th className="p-4 font-semibold">Assigned To</th>
              <th className="p-4 font-semibold">Email</th>
              <th className="p-4 font-semibold">Source</th>
              <th className="p-4 font-semibold">Due Date</th>
              <th className="p-4 text-center font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
  {projects.length > 0 ? (
    projects.map((item) => (
      <tr key={item.project_id} className='even:bg-gradient-to-r from-gray-100 to-gray-100 odd:bg-white'>
        <td className="text-center space-y-6">{item.project_id}</td>
        <td className="text-center space-y-6">{item.project_name}</td>
        <td className="text-center space-y-6 max-w-[180px] truncate">{item.description}</td>
        <td className="text-center space-y-6">{item.company_name}</td>
        <td className="text-center space-y-6">{item.phone}</td>
        <td className="text-center space-y-6">
            {item.assigned_to === null ? 
            <button className='rounded-lg border-blue-600 bg-blue-100 text-blue-600 hover:cursor-pointer hover:bg-blue-600 hover:text-white transition-all duration-300 ease-in-out p-1'
            onClick={()=>{
                setSelectedProject(item);
                setAssignModal(true);
            }}>Assign</button> 
            :
            <button className='rounded-lg border-green-600 bg-green-100 text-green-600 p-1'>{item.assigned_to_name}</button>
        }
        </td>
        <td className="text-center space-y-6">{item.email}</td>
        <td className="text-center space-y-6">{item.source}</td>
        <td className="text-center space-y-6">{formatDate(item.due_date)}</td>
        <td className="flex items-center justify-center">
  <button className="p-2 rounded-full hover:bg-gray-100 text-blue-700 hover:cursor-pointer ">
    <FiEdit size={18} />
  </button>
  <button className="p-2 rounded-full hover:bg-gray-100 text-blue-700 hover:cursor-pointer " onClick={()=>handleView(item)}>
    <FiEye size={18} />
  </button>
</td>

      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="10" className="text-center p-4 text-gray-500">
        No projects found
      </td>
    </tr>
  )}
</tbody>

          </table>
        </div>
        {viewModal && selectedProject && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl p-6 relative">

      {/* Header */}
      <div className="flex justify-between items-center pb-4 mb-4">
        <h2 className="text-2xl font-semibold">Project Details</h2>
        <button
          onClick={() => setViewModal(false)}
          className="p-2 rounded-full hover:bg-gray-100"
        >
          <FiX size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="grid grid-cols-2 gap-6 text-sm">

        <div>
          <p className="text-gray-500">Project Name</p>
          <p className="font-medium">{selectedProject.project_name}</p>
        </div>

        <div>
          <p className="text-gray-500">Company Name</p>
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

        <div>
          <p className="text-gray-500">Assigned To</p>
          <p className="font-medium">{selectedProject.assigned_to || "Unassigned"}</p>
        </div>

        <div>
          <p className="text-gray-500">Source</p>
          <p className="font-medium">{selectedProject.source}</p>
        </div>

        <div>
          <p className="text-gray-500">Due Date</p>
          <p className="font-medium">
            {new Date(selectedProject.due_date).toLocaleDateString()}
          </p>
        </div>

        {/* Full Width */}
        <div className="col-span-2">
          <p className="text-gray-500">Description</p>
          <p className="font-medium text-gray-800 mt-1">
            {selectedProject.description}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end mt-6">
        <button
          onClick={() => setViewModal(false)}
          className="px-6 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-900"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}

{assignModal && selectedProject && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl relative">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Assign Project</h2>
        <button
          onClick={() => setAssignModal(false)}
          className="p-2 rounded-full hover:bg-gray-100"
        >
          <FiX size={18} />
        </button>
      </div>

      {/* Project Info */}
      <p className="text-sm text-gray-600 mb-2">
        Project: <span className="font-medium">{selectedProject.project_name}</span>
      </p>

      {/* Select User */}
      <select
        value={assignedUser}
        onChange={(e) => setAssignUser(e.target.value)}
        className="w-full border rounded-xl p-2 mt-2"
      >
        <option value="">Select User</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-6">
        <button
          onClick={() => setAssignModal(false)}
          className="px-4 py-2 rounded-xl border"
        >
          Cancel
        </button>

        <button
          onClick={handleAssign}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
          disabled={!assignedUser}
        >
          Assign
        </button>
      </div>
    </div>
  </div>
)}


    </div>
  )
}

export default Projects
