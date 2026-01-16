import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiSearch } from "react-icons/fi";
import api from "../../utils/RoutingApi";

const Reports = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const getToday = () => new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [modal, setModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [form, setForm] = useState({
    title: "",
    message: "",
  });
  const [viewModal, setViewModal] = useState(false);
const [viewReport, setViewReport] = useState(null);

const openViewModal = (report) => {
  setViewReport(report);
  setViewModal(true);
};

const closeViewModal = () => {
  setViewModal(false);
  setViewReport(null);
};


  // const items_per_page = 10;
  // const [currentPage, setCurrentPage] = useState(1);

  /* ================= FETCH PROJECT REPORTS ================= */

  const fetchReports = async () => {
    try {
      const res = await api.get("/project-reports");
      setReports(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
  if (reports.length > 0) {
    console.log("Sample report row:", reports[0]);
  }
}, [reports]);


  /* ================= FILTER LOGIC ================= */

  const filteredReports = reports.filter((item) => {
    const matchesSearch =
      String(item.project_id).includes(searchTerm) ||
      item.project_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all"
        ? true
        : item.report_status === statusFilter;

    const matchesDate =
      selectedDate === ""
        ? true
        : new Date(item.started_at).toISOString().split("T")[0] === selectedDate;

    return matchesSearch && matchesStatus && matchesDate;
  });

  /* ================= PAGINATION ================= */

  // const totalPages = Math.max(
  //   1,
  //   Math.ceil(filteredReports.length / items_per_page)
  // );

  // useEffect(() => {
  //   if (filteredReports.length === 0) {
  //     setCurrentPage(1);
  //   } else if (currentPage > totalPages) {
  //     setCurrentPage(totalPages);
  //   }
  // }, [filteredReports.length, totalPages]);

  // const startIndex = (currentPage - 1) * items_per_page;
  // const paginatedReports = filteredReports.slice(
  //   startIndex,
  //   startIndex + items_per_page
  // );

  /* ================= FORMAT DATE ================= */

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  /* ================= SEND NOTIFICATION ================= */
const handleSubmit = async () => {
  if (!selectedReport) return;

  try {
    await api.post(
      "/notifications/project-report",
      {
        report_id: selectedReport.report_id,
        title: form.title,
        message: form.message,
      },
      { withCredentials: true }
    );

    toast.success("Update request sent");
    setModal(false);
    setSelectedReport(null);
    setForm({ title: "", message: "" });
  } catch (err) {
    console.error(err.response?.data || err.message);
    toast.error("Failed to send update request");
  }
};


 return (
    <div className="w-full min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6">

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl mt-4 sm:text-3xl lg:text-4xl font-bold text-gray-900">
          Project Reports
        </h1>
        <p className="text-gray-500 mt-1">
          View and track project working logs.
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

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white shadow"
          >
            <option className="text-[10px]" value="all">All</option>
            <option className="text-[10px]" value="WORKING">Working</option>
            <option className="text-[10px]" value="CLOSED">Closed</option>
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white shadow"
          />
        </div>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
        {filteredReports.map((item) => (
          <div
            key={item.report_id}
            className="bg-white rounded-xl p-4 shadow-md"
          >
            <div className="flex justify-between items-start">
              <h3 className="font-semibold truncate">{item.project_name}</h3>
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  item.report_status === "WORKING"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {item.report_status}
              </span>
            </div>

            <p className="text-sm text-gray-500 mt-1">
              Project #{item.project_id}
            </p>
            <p className="text-sm text-gray-500">User: {item.user_name}</p>

            <p className="text-xs text-gray-400 mt-2">
              Started: {formatDateTime(item.started_at)}
            </p>
            <p className="text-xs text-gray-400">
              Closed: {formatDateTime(item.closed_at)}
            </p>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => openViewModal(item)}
                className="flex-1 bg-gray-100 rounded-lg py-2"
              >
                View
              </button>

              {item.report_status === "CLOSED" && (
                <button
                  onClick={() => {
                    setSelectedReport(item);
                    setForm({ title: item.project_name, message: "" });
                    setModal(true);
                  }}
                  className="flex-1 bg-blue-100 text-blue-600 rounded-lg px-2 py-2"
                >
                  Request
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden lg:block bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr className="text-center">
              <th className="p-4">ID</th>
              <th className="p-4">Project</th>
              <th className="p-4">Started</th>
              <th className="p-4">Closed</th>
              <th className="p-4">Status</th>
              <th className="p-4">User</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((item) => (
              <tr key={item.report_id} className="text-center hover:bg-gray-50 text-xs">
                <td className="p-4">{item.report_id}</td>
                <td className="p-4">
                  {item.project_name} ({item.project_id})
                </td>
                <td className="p-4">{formatDateTime(item.started_at)}</td>
                <td className="p-4">{formatDateTime(item.closed_at)}</td>
                <td className="p-4">{item.report_status}</td>
                <td className="p-4">{item.user_name}</td>
                <td className="p-4 space-x-2">
                  <button
                    onClick={() => openViewModal(item)}
                    className="bg-gray-100 px-3 py-2 rounded hover:cursor-pointer hover:bg-gray-300"
                  >
                    View
                  </button>
                  {item.report_status === "CLOSED" && (
                    <button
                      onClick={() => {
                        setSelectedReport(item);
                        setForm({ title: item.project_name, message: "" });
                        setModal(true);
                      }}
                      className="bg-blue-100 text-blue-600 px-2 py-2 rounded hover:bg-blue-600 hover:cursor-pointer hover:text-white"
                    >
                      Request Update
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {/* <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Prev
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Next
        </button>
      </div> */}

      {/* VIEW MODAL */}
      {viewModal && viewReport && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white max-w-2xl w-full p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4 ">
              Project Report Details
            </h2>
            <p><b>Project:</b> {viewReport.project_name}</p>
            <p><b>User:</b> {viewReport.user_name}</p>
            <p><b>Status:</b> {viewReport.report_status}</p>
            <p className="mt-2">
              <b>Start:</b> {viewReport.start_description || "—"}
            </p>
            <p className="mt-2">
              <b>Close:</b> {viewReport.close_description || "—"}
            </p>

            <div className="text-right mt-6">
              <button
                onClick={closeViewModal}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REQUEST MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white max-w-md w-full p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4">Request Update</h2>

            <input
              className="w-full border p-2 rounded mb-3"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <textarea
              className="w-full border p-2 rounded mb-4"
              rows={4}
              placeholder="Message"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModal(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

};

export default Reports;
