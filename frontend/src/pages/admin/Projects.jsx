import React, { useEffect, useState } from 'react';
import api from '../../utils/RoutingApi';
import { FiEdit, FiEye, FiSearch, FiBriefcase, FiCalendar, FiUser, FiX, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [viewModal, setViewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [assignModal, setAssignModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [assignedUser, setAssignedUser] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    try { const res = await api.get('/admin/users'); setUsers(res.data); } catch (err) { console.log(err); toast.error('Failed to load users!'); }
  }

  useEffect(() => { if (assignModal) fetchUsers(); }, [assignModal]);

  const fetchProjects = async () => {
    try { const response = await api.get('/admin/projects'); setProjects(response.data); } catch (err) { console.log(err); }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const handleAssign = async () => {
    if (!assignedUser) return;
    try {
      await api.put('/admin/projects/assign', { project_id: selectedProject.project_id, user_id: Number(assignedUser) })
      toast.success('Project Assigned Successfully!'); setAssignModal(false); setAssignedUser(""); fetchProjects();
    } catch (err) { console.error("Assign error:", err); toast.error("Failed to assign user!"); }
  }

  const filterProject = projects.filter((item) => {
    return String(item.project_id).includes(searchTerm) || item.project_name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  useEffect(() => { fetchProjects(); }, []);

  return (
    <div className="w-full h-full animate-fadeIn">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Projects
          </h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">Manage and assign projects efficiently.</p>
        </div>
        {/* SEARCH */}
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm"
          />
        </div>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {filterProject.map((item, index) => (
          <div key={item.project_id} className="glass-card p-5 rounded-xl border border-slate-100 shadow-sm animate-fadeInUp" style={{ animationDelay: `${index * 0.05}s` }}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <FiBriefcase size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 line-clamp-1">{item.project_name}</h3>
                  <p className="text-xs text-slate-500">{item.company_name}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-500">
                <FiCalendar className="text-slate-400" /> {formatDate(item.due_date)}
              </div>
              {item.assigned_to ? (
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  <FiUser size={12} /> {item.assigned_to_name}
                </span>
              ) : (
                <button onClick={() => { setSelectedProject(item); setAssignModal(true); }} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors">
                  + Assign
                </button>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-50 flex gap-2">
              <button onClick={() => { setSelectedProject(item); setViewModal(true); }} className="flex-1 py-2 rounded-lg bg-slate-50 text-slate-600 font-medium hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                <FiEye /> View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block glass-card rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden animate-fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 backdrop-blur-md text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-sm">ID</th>
                <th className="p-4 font-semibold text-sm">Project Name</th>
                <th className="p-4 font-semibold text-sm">Company</th>
                <th className="p-4 font-semibold text-sm">Assigned To</th>
                <th className="p-4 font-semibold text-sm">Due Date</th>
                <th className="p-4 font-semibold text-sm text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filterProject.map((item, index) => (
                <tr key={item.project_id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="p-4 text-slate-500 font-mono text-xs">#{item.project_id}</td>
                  <td className="p-4 font-medium text-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs">
                        <FiBriefcase />
                      </div>
                      {item.project_name}
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{item.company_name}</td>
                  <td className="p-4">
                    {item.assigned_to ? (
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs border border-emerald-200">
                          {item.assigned_to_name.charAt(0)}
                        </span>
                        <span className="text-sm text-slate-700">{item.assigned_to_name}</span>
                      </div>
                    ) : (
                      <button onClick={() => { setSelectedProject(item); setAssignModal(true); }} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100 transition-all active:scale-95">
                        + Assign User
                      </button>
                    )}
                  </td>
                  <td className="p-4 text-slate-500 text-sm font-mono">{formatDate(item.due_date)}</td>
                  <td className="p-4 flex justify-center gap-2">
                    <button onClick={() => { setSelectedProject(item); setViewModal(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="View Details">
                      <FiEye size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Edit">
                      <FiEdit size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filterProject.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400 italic">No projects found matching your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= VIEW MODAL ================= */}
      {viewModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-4">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FiBriefcase className="text-indigo-500" /> Project Details
              </h2>
              <button onClick={() => setViewModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Project Name</label>
                  <p className="text-lg font-bold text-slate-800 mt-1">{selectedProject.project_name}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Company</label>
                  <p className="text-base font-medium text-slate-700 mt-1">{selectedProject.company_name}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Due Date</label>
                  <p className="text-base font-medium text-slate-700 mt-1 flex items-center gap-2"><FiCalendar /> {formatDate(selectedProject.due_date)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Contact Email</label>
                  <p className="text-base font-medium text-slate-700 mt-1">{selectedProject.email}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Contact Phone</label>
                  <p className="text-base font-medium text-slate-700 mt-1">{selectedProject.phone}</p>
                </div>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Description</label>
                <div className="mt-2 p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 leading-relaxed text-sm">
                  {selectedProject.description}
                </div>
              </div>
            </div>

            <div className="flex justify-end p-6 bg-slate-50 border-t border-slate-100">
              <button onClick={() => setViewModal(false)} className="px-6 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ASSIGN MODAL ================= */}
      {assignModal && selectedProject && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl overflow-hidden animate-scaleUp mx-4">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Assign Project</h2>
              <button onClick={() => setAssignModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors">
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 p-3 rounded-lg flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <FiBriefcase />
                </div>
                <div>
                  <p className="text-xs text-blue-600 font-bold uppercase">Project</p>
                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{selectedProject.project_name}</p>
                </div>
              </div>

              <label className="text-sm font-bold text-slate-600 mb-2 block">Select User</label>
              <select
                value={assignedUser}
                onChange={(e) => setAssignedUser(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="">Choose a team member...</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 p-6 pt-2">
              <button onClick={() => setAssignModal(false)} className="px-5 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition-colors">
                Cancel
              </button>
              <button disabled={!assignedUser} onClick={handleAssign} className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100">
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects
