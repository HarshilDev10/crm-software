import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCalendar, FiCheckCircle, FiClock, FiCrosshair, FiMapPin, FiSave, FiXCircle } from "react-icons/fi";
import api from "../../utils/RoutingApi";
import useSocket from "../../hooks/useSocket";
import { formatDate, formatTime, toInputDate } from "../../utils/formatters";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => toInputDate(new Date()));
  const [activeTab, setActiveTab] = useState("attendance");

  const [officeForm, setOfficeForm] = useState({
    latitude: "",
    longitude: "",
    radius_meters: "200",
  });
  const [savingLocation, setSavingLocation] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [attRes, leavesRes] = await Promise.all([
        api.get(`/admin/attendance?date=${selectedDate}`),
        api.get(`/admin/leave-requests?date=${selectedDate}`),
      ]);
      setAttendance(attRes.data || []);
      setLeaveRequests(leavesRes.data || []);
    } catch {
      toast.error("Failed to fetch attendance data");
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  const fetchOfficeLocation = useCallback(async () => {
    try {
      const res = await api.get("/admin/attendance/office-location");
      if (res.data) {
        setOfficeForm({
          latitude: String(res.data.latitude ?? ""),
          longitude: String(res.data.longitude ?? ""),
          radius_meters: String(res.data.radius_meters ?? 200),
        });
      }
    } catch {
      // Keep form empty if unavailable
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchOfficeLocation();
  }, [fetchOfficeLocation]);

  useSocket("attendance:updated", fetchData);
  useSocket("leave:created", fetchData);
  useSocket("leave:updated", fetchData);

  const handleSaveOfficeLocation = async (payload) => {
    try {
      setSavingLocation(true);
      const res = await api.put("/admin/attendance/office-location", payload);
      setOfficeForm({
        latitude: String(res.data.latitude),
        longitude: String(res.data.longitude),
        radius_meters: String(res.data.radius_meters),
      });
      toast.success(res.data.message || "Office GPS location updated!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update office location");
    } finally {
      setSavingLocation(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    toast.loading("Detecting your current GPS location...", { id: "office-geo" });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        toast.dismiss("office-geo");
        await handleSaveOfficeLocation({
          latitude,
          longitude,
          radius_meters: Number(officeForm.radius_meters) || 200,
        });
      },
      (error) => {
        const msg =
          error.code === error.TIMEOUT
            ? "Location request timed out. Please try again."
            : "Location access denied. Please allow browser location access.";
        toast.error(msg, { id: "office-geo" });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleManualLocationSubmit = async (e) => {
    e.preventDefault();
    await handleSaveOfficeLocation({
      latitude: Number(officeForm.latitude),
      longitude: Number(officeForm.longitude),
      radius_meters: Number(officeForm.radius_meters) || 200,
    });
  };

  const handleLeaveStatus = async (id, status) => {
    try {
      await api.put(`/admin/leave-requests/${id}`, { status });
      toast.success(`Leave request ${status.toLowerCase()}!`);
      fetchData();
    } catch {
      toast.error("Failed to update leave status");
    }
  };

  if (loading && attendance.length === 0) {
    return <LoadingSpinner label="Loading attendance records..." />;
  }

  return (
    <div>
      <PageHeader
        title="Attendance & Leaves"
        subtitle="Monitor daily employee check-ins, working hours, leave requests, and office GPS geofence."
      />

      {/* Office GPS Location Settings Card */}
      <form
        onSubmit={handleManualLocationSubmit}
        className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col xl:flex-row xl:items-end justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
            <FiMapPin size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">Office GPS Address (Auto Check-In Geofence)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Employees opening or logging in within this radius are automatically checked in.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              required
              value={officeForm.latitude}
              onChange={(e) => setOfficeForm({ ...officeForm, latitude: e.target.value })}
              className="w-full lg:w-40 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
              placeholder="e.g. 20.39634"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              required
              value={officeForm.longitude}
              onChange={(e) => setOfficeForm({ ...officeForm, longitude: e.target.value })}
              className="w-full lg:w-40 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
              placeholder="e.g. 72.91285"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Radius (meters)
            </label>
            <input
              type="number"
              min="10"
              max="50000"
              required
              value={officeForm.radius_meters}
              onChange={(e) => setOfficeForm({ ...officeForm, radius_meters: e.target.value })}
              className="w-full lg:w-28 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex gap-2 sm:col-span-3 lg:col-span-1">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={savingLocation}
              className="flex-1 lg:flex-none px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <FiCrosshair size={14} /> Use Current Location
            </button>

            <button
              type="submit"
              disabled={savingLocation}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              <FiSave size={14} /> Save
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("attendance")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "attendance"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            Daily Presence
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("leaves")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "leaves"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            Leave Requests ({leaveRequests.length})
          </button>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
          <FiCalendar className="text-slate-400" size={16} />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer"
          />
        </div>
      </div>

      {activeTab === "attendance" ? (
        attendance.length === 0 ? (
          <EmptyState title="No attendance records" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:hidden gap-4">
              {attendance.map((emp) => {
                const statusLabel = emp.check_in ? emp.status || "PRESENT" : "ABSENT";
                return (
                  <div key={emp.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-slate-800">{emp.name}</h3>
                        <p className="text-xs text-slate-400 uppercase">{emp.role}</p>
                      </div>
                      <Badge>{statusLabel}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs text-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-slate-400 block">In</span>
                        <span className="font-semibold text-slate-700">{formatTime(emp.check_in)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Out</span>
                        <span className="font-semibold text-slate-700">{formatTime(emp.check_out)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Hours</span>
                        <span className="font-semibold text-blue-600">{emp.total_hours || "0.00"}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-4">Employee</th>
                      <th className="p-4 text-center">Check In</th>
                      <th className="p-4 text-center">Check Out</th>
                      <th className="p-4 text-center">Working Hours</th>
                      <th className="p-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendance.map((emp) => {
                      const statusLabel = emp.check_in ? emp.status || "PRESENT" : "ABSENT";
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/70">
                          <td className="p-4 font-semibold text-slate-800">{emp.name}</td>
                          <td className="p-4 text-center text-slate-600">{formatTime(emp.check_in)}</td>
                          <td className="p-4 text-center text-slate-600">{formatTime(emp.check_out)}</td>
                          <td className="p-4 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold">
                              <FiClock size={12} /> {emp.total_hours || "0.00"} hrs
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <Badge>{statusLabel}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )
      ) : leaveRequests.length === 0 ? (
        <EmptyState title="No leave requests for this date" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {leaveRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 border-t-4 border-t-indigo-600 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-3">
                  <div>
                    <h3 className="font-bold text-slate-800">{req.user_name}</h3>
                    <p className="text-xs text-slate-500">{req.leave_type}</p>
                  </div>
                  <Badge>{req.status}</Badge>
                </div>

                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
                  <FiCalendar className="text-indigo-500" />
                  {formatDate(req.start_date)} – {formatDate(req.end_date)}
                </p>

                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {req.reason}
                </p>
              </div>

              {req.status === "PENDING" && (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleLeaveStatus(req.id, "REJECTED")}
                    className="flex-1 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <FiXCircle size={14} /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLeaveStatus(req.id, "APPROVED")}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <FiCheckCircle size={14} /> Approve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Attendance;
