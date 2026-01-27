import React, { useEffect, useState } from "react";
import { FiEye } from "react-icons/fi";
import api from "../../utils/RoutingApi";

const MyProjects = () => {
  const [projects, setProjects] = useState([]);
  const [viewModal, setViewModal] = useState(false);
const [selectedProject, setSelectedProject] = useState(null);
const [actionModal, setActionModal] = useState(false);
const [actionType, setActionType] = useState(""); // START or CLOSE
const [description, setDescription] = useState("");
const [workFilter, setWorkFilter] = useState("all");

const openViewModal = (project) => {
  setSelectedProject(project);
  setViewModal(true);
};

const closeViewModal = () => {
  setSelectedProject(null);
  setViewModal(false);
};

const openActionModal = (project, type) => {
  setSelectedProject(project);
  setActionType(type);
  setDescription("");
  setActionModal(true);
  fetchProjects();
};

const closeActionModal = () => {
  setActionModal(false);
  setSelectedProject(null);
  fetchProjects();
};

  const fetchProjects = async () => {
    try {
      const res = await api.get("/user/projects");
      setProjects(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
  if (workFilter === "working") {
    return project.running_status === "STARTED";
  }

  if (workFilter === "not_working") {
    return project.running_status === null;
  }

  return true; 
});


  const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const submitProjectAction = async () => {
  try {
    const url =
      actionType === "START"
        ? "/user/projects/start"
        : "/user/projects/close";

    await api.post(url, {
      project_id: selectedProject.project_id,
      description,
    });

    alert(`Project ${actionType.toLowerCase()}ed successfully`);
    closeActionModal();
  } catch (err) {
    console.log(err);
    alert("Action failed");
  }
};


  return (
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 pb-24">


      {/* HEADER */}
<div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
  My Projects
</h1>

        <p className="text-gray-500 mt-1">
          Projects assigned to you by the organization.
        </p>
        </div>
        <div className="flex gap-3">
  <button
    onClick={() => setWorkFilter("all")}
    className={`px-4 py-2 rounded-lg text-sm 
      ${workFilter === "all"
        ? "bg-blue-600 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
  >
    All
  </button>

  <button
    onClick={() => setWorkFilter("working")}
    className={`px-4 py-2 rounded-lg text-sm
      ${workFilter === "working"
        ? "bg-green-600 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
  >
    Working
  </button>

  <button
    onClick={() => setWorkFilter("not_working")}
    className={`px-4 py-2 rounded-lg text-sm
      ${workFilter === "not_working"
        ? "bg-red-600 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
  >
    Not Working
  </button>
</div>

      </div>

      {/* PROJECT LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-24">


        {filteredProjects.length > 0 ? ( filteredProjects.map((project) => (
          <div
            key={project.project_id}
            className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 hover:shadow-xl transition"
          >
            {/* PROJECT NAME */}
            <h2 className="text-xl font-semibold text-gray-800 mb-1">
              {project.project_name}
            </h2>

            <p className="text-sm text-gray-500 mb-3">
              {project.company_name || "—"}
            </p>

            {/* DETAILS */}
            <div className="space-y-2 text-sm text-gray-700">

              <div className="flex justify-between">
                <span className="text-gray-500">Assigned By</span>
                <span className="font-medium">
                  {project.assigned_by_name || "—"}<span className="text-xs">({project.assigned_by_designation})</span> 
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Phone</span>
                <span className="font-medium">
                  {project.phone || "—"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Deadline</span>
                <span className="font-medium">
                  {formatDate(project.due_date)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Source</span>
                <span className="font-medium">
                  {project.source || "—"}
                </span>
              </div>

            </div>

            {/* ACTION */}
            <div className="flex justify-between mt-5 items-center">
              <div className="space-x-2">
  <button
  disabled={project.running_status === "STARTED"}
  onClick={() => openActionModal(project, "START")}
  className={`px-2 rounded-lg
    ${
      project.running_status === "STARTED"
        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
        : "bg-green-100 text-green-700 hover:bg-green-700 hover:text-white"
    }`}
>
  Start
</button>

<button
  disabled={project.running_status !== "STARTED"}
  onClick={() => openActionModal(project, "CLOSE")}
  className={`px-2 rounded-lg
    ${
      project.running_status !== "STARTED"
        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
        : "bg-red-100 text-red-700 hover:bg-red-700 hover:text-white"
    }`}
>
  Close
</button>

</div>

              <div>
              <button
              onClick={()=>openViewModal(project)}
              className="flex items-center gap-2 px-2 py-1 text-sm rounded-xl
              bg-blue-100 text-blue-700 hover:bg-blue-700 hover:text-white transition hover:cursor-pointer"
              >
                <FiEye />
                View Project
              </button>
                </div>
            </div>

          </div>))
        ) : (
    <div className="col-span-full flex justify-center items-center py-20">
      <p className="text-gray-500 text-lg font-medium">
        No Projects Found!
      </p>
    </div>
  )}

      </div>
      {viewModal && selectedProject && (
  <div className="fixed inset-0 z-50 flex items-center justify-center
                  bg-black/40 backdrop-blur-sm px-4">

    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl
                    p-6 relative max-h-[90vh] overflow-y-auto
                    animate-fadeIn">

      {/* MODAL HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-gray-800">
          Project Details
        </h2>
        <button
          onClick={closeViewModal}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ✕
        </button>
      </div>

      {/* MODAL CONTENT */}
      <div className="space-y-4 text-sm text-gray-700">

        <div>
          <span className="text-gray-500">Project Name</span>
          <p className="font-medium">{selectedProject.project_name}</p>
        </div>

        <div>
          <span className="text-gray-500">Company</span>
          <p className="font-medium">
            {selectedProject.company_name || "—"}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Assigned By</span>
          <p className="font-medium">
            {selectedProject.assigned_by_name} ({selectedProject.assigned_by_designation})
          </p>
        </div>

        <div>
          <span className="text-gray-500">Phone</span>
          <p className="font-medium">
            {selectedProject.phone || "—"}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Deadline</span>
          <p className="font-medium">
            {formatDate(selectedProject.due_date)}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Source</span>
          <p className="font-medium">
            {selectedProject.source || "—"}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Description</span>
          <p className="font-medium whitespace-pre-wrap">
            {selectedProject.description || "No description provided"}
          </p>
        </div>

      </div>

      {/* MODAL FOOTER */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={closeViewModal}
          className="px-5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition"
        >
          Close
        </button>
      </div>

    </div>
  </div>
)}


{actionModal && selectedProject && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          {actionType} Project
        </h2>
        <button
          onClick={closeActionModal}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ×
        </button>
      </div>

      {/* PROJECT INFO */}
      <div className="mb-3">
        <p className="text-sm text-gray-500">Project</p>
        <p className="font-medium text-gray-800">
          {selectedProject.project_name}
        </p>
      </div>

      {/* DESCRIPTION */}
      <div className="mb-4">
        <label className="text-sm text-gray-500">
          Work Update / Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full mt-1 border rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter what you worked on or reason for closing"
        />
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-3">
        <button
          onClick={closeActionModal}
          className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition"
        >
          Cancel
        </button>

        <button
          onClick={submitProjectAction}
          className={`px-4 py-2 rounded-xl text-white transition
            ${
              actionType === "START"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
        >
          Confirm {actionType}
        </button>
      </div>

    </div>
  </div>
)}


    </div>
  );
};

export default MyProjects;
