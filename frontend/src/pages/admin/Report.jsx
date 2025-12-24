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


  const items_per_page = 10;
  const [currentPage, setCurrentPage] = useState(1);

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

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReports.length / items_per_page)
  );

  useEffect(() => {
    if (filteredReports.length === 0) {
      setCurrentPage(1);
    } else if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredReports.length, totalPages]);

  const startIndex = (currentPage - 1) * items_per_page;
  const paginatedReports = filteredReports.slice(
    startIndex,
    startIndex + items_per_page
  );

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
    <div className="p-8 w-full bg-gray-50">

      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Project Reports</h1>
        <p className="text-gray-500 mt-1">
          View and track project working logs.
        </p>
      </div>

      {/* FILTERS */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="relative w-80">
          <FiSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
          <input
            type="search"
            placeholder="Search by project..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-2xl bg-white shadow-sm"
          />
        </div>

        <div className="flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white shadow-md"
          >
            <option value="all">All</option>
            <option value="WORKING">Working</option>
            <option value="CLOSED">Closed</option>
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 rounded-xl bg-white shadow-md"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="mt-10 bg-white rounded-3xl shadow-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100 text-sm text-gray-700">
            <tr className="text-center">
              <th className="p-4">Report ID</th>
              <th className="p-4">Project</th>
              <th className="p-4">Started At</th>
              <th className="p-4">Closed At</th>
              <th className="p-4">Status</th>
              <th className="p-4">User</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {paginatedReports.length > 0 ? (
              paginatedReports.map((item) => (
                <tr
                  key={item.report_id}
                  className="text-center text-sm hover:bg-gray-100"
                >
                  <td className="p-4">{item.report_id}</td>
                  <td className="p-4">
                    {item.project_name} ({item.project_id})
                  </td>
                  <td className="p-4">{formatDateTime(item.started_at)}</td>
                  <td className="p-4">{formatDateTime(item.closed_at)}</td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium
                        ${
                          item.report_status === "WORKING"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                    >
                      {item.report_status}
                    </span>
                  </td>

                  <td className="p-4">{item.user_name}</td>

                  <td className="p-4 space-x-2">

  {/* VIEW BUTTON */}
  <button
    onClick={() => openViewModal(item)}
    className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-200"
  >
    View
  </button>

  {/* REQUEST UPDATE (only if closed) */}
  {item.report_status === "CLOSED" && (
    <button
      onClick={() => {
        setSelectedReport(item);
        setForm({
          title: `${item.project_name}`,
          message: "",
        });
        setModal(true);
      }}
      className="bg-blue-100 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-200"
    >
      Request Update
    </button>
  )}

</td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="p-10 text-center text-gray-500">
                  No Project Reports Found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* PAGINATION */}
        {filteredReports.length > 0 && (
          <div className="flex justify-center gap-4 py-6">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40"
            >
              Prev
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-[450px] p-6">
            <h2 className="text-xl font-semibold mb-4">
              Send Update Notification
            </h2>

            <div className="mb-3">
              <label className="block text-sm mb-1">Title</label>
              <input
                name="title"
                value={form.title}
                placeholder="Enter project title"
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm mb-1">Message</label>
              <textarea
                rows={4}
                name="message"
                value={form.message}
                placeholder="Enter update request"
                onChange={(e) =>
                  setForm({ ...form, message: e.target.value })
                }
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModal(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Close
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
      {viewModal && viewReport && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-gray-800">
          Project Report Details
        </h2>
        <button
          onClick={closeViewModal}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ×
        </button>
      </div>

      {/* CONTENT */}
      <div className="space-y-4 text-sm text-gray-700">

        <div>
          <span className="text-gray-500">Project</span>
          <p className="font-medium">
            {viewReport.project_name} (#{viewReport.project_id})
          </p>
        </div>

        <div>
          <span className="text-gray-500">Worked By</span>
          <p className="font-medium">{viewReport.user_name}</p>
        </div>

        <div>
          <span className="text-gray-500">Started At</span>
          <p className="font-medium">
            {formatDateTime(viewReport.started_at)}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Closed At</span>
          <p className="font-medium">
            {formatDateTime(viewReport.closed_at)}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Status</span>
          <p
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold
              ${
                viewReport.report_status === "WORKING"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-700"
              }`}
          >
            {viewReport.report_status}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Start Description</span>
          <p className="font-medium whitespace-pre-wrap">
            {viewReport.start_description || "—"}
          </p>
        </div>

        <div>
          <span className="text-gray-500">Close Description</span>
          <p className="font-medium whitespace-pre-wrap">
            {viewReport.close_description || "—"}
          </p>
        </div>

      </div>

      {/* FOOTER */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={closeViewModal}
          className="px-5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300"
        >
          Close
        </button>
      </div>

    </div>
  </div>
)}


    </div>
  );
};

export default Reports;
