import { useEffect, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  ShieldCheck,
  ShieldOff,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  Mail,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name = "") => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
};

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalStudents: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updatingStudentId, setUpdatingStudentId] = useState(null);

  const fetchStudents = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/students", {
        params: {
          page,
          limit: 10,
          search,
          status,
        },
      });

      const data = response.data;

      setStudents(data.students || []);
      setStatistics(
        data.statistics || {
          total: 0,
          active: 0,
          inactive: 0,
        },
      );

      setPagination(
        data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalStudents: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      );
    } catch (err) {
      console.error("Fetch students error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load students. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    // Fetch again when the page, search or filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleViewStudent = async (studentId) => {
    try {
      setDetailsLoading(true);
      setSelectedStudent(null);

      const response = await api.get(`/admin/students/${studentId}`);

      setSelectedStudent(response.data.student);
    } catch (err) {
      console.error("Student details error:", err);

      alert(err.response?.data?.message || "Unable to load student details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleToggleStatus = async (student) => {
    const nextStatus = !student.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${student.name}'s account?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingStudentId(student._id);

      const response = await api.patch(
        `/admin/students/${student._id}/status`,
        { isActive: nextStatus },
      );

      const updatedStudent = response.data.student;

      setStudents((previous) =>
        previous.map((item) =>
          item._id === updatedStudent._id ? updatedStudent : item,
        ),
      );

      if (selectedStudent && selectedStudent._id === updatedStudent._id) {
        setSelectedStudent(updatedStudent);
      }

      // Refresh statistics and current filtered results.
      await fetchStudents(true);
    } catch (err) {
      console.error("Update student status error:", err);

      alert(err.response?.data?.message || "Unable to update student account.");
    } finally {
      setUpdatingStudentId(null);
    }
  };

  const statCards = [
    {
      title: "Total Students",
      value: statistics.total,
      icon: Users,
      iconClass: "bg-violet-100 text-violet-700",
    },
    {
      title: "Active Students",
      value: statistics.active,
      icon: UserCheck,
      iconClass: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Inactive Students",
      value: statistics.inactive,
      icon: UserX,
      iconClass: "bg-red-100 text-red-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-violet-100 p-2.5 text-violet-700">
              <Users size={23} />
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              Manage Students
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            View student accounts and manage their access to ExamMaster.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchStudents(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.iconClass}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={handleSearch}
            className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by student name or email..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "All Students", value: "all" },
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleStatusFilter(filter.value)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  status === filter.value
                    ? "bg-violet-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>

          <button
            type="button"
            onClick={() => fetchStudents()}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Students table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-bold text-gray-900">Student Accounts</h2>

          <p className="text-sm text-gray-500">
            {pagination.totalStudents} students found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle size={30} className="animate-spin text-violet-600" />
            <p className="text-sm text-gray-500">Loading students...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="rounded-full bg-gray-100 p-4 text-gray-400">
              <Users size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-gray-800">
              No students found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Student
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Email
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Joined
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {students.map((student) => (
                    <tr
                      key={student._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {student.profileImage ? (
                            <img
                              src={student.profileImage}
                              alt={student.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                              {getInitials(student.name)}
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-900">
                              {student.name}
                            </p>

                            <p className="text-xs text-gray-400">Student</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {student.email}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(student.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            student.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              student.isActive ? "bg-emerald-500" : "bg-red-500"
                            }`}
                          />
                          {student.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewStudent(student._id)}
                            title="View student"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(student)}
                            disabled={updatingStudentId === student._id}
                            title={
                              student.isActive
                                ? "Deactivate student"
                                : "Activate student"
                            }
                            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              student.isActive
                                ? "border-red-100 text-red-600 hover:bg-red-50"
                                : "border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {updatingStudentId === student._id ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : student.isActive ? (
                              <ShieldOff size={17} />
                            ) : (
                              <ShieldCheck size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Page {pagination.currentPage} of{" "}
                {Math.max(pagination.totalPages, 1)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPrevPage}
                  onClick={() =>
                    setPage((previous) => Math.max(previous - 1, 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Student details modal */}
      {(detailsLoading || selectedStudent) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!detailsLoading) setSelectedStudent(null);
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {detailsLoading ? (
              <div className="flex min-h-48 flex-col items-center justify-center gap-3">
                <LoaderCircle
                  size={30}
                  className="animate-spin text-violet-600"
                />
                <p className="text-sm text-gray-500">
                  Loading student details...
                </p>
              </div>
            ) : selectedStudent ? (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">
                    Student Details
                  </h2>

                  <button
                    type="button"
                    onClick={() => setSelectedStudent(null)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="mt-6 flex flex-col items-center border-b border-gray-100 pb-6">
                  {selectedStudent.profileImage ? (
                    <img
                      src={selectedStudent.profileImage}
                      alt={selectedStudent.name}
                      className="h-20 w-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-100 text-2xl font-bold text-violet-700">
                      {getInitials(selectedStudent.name)}
                    </div>
                  )}

                  <h3 className="mt-3 text-xl font-bold text-gray-900">
                    {selectedStudent.name}
                  </h3>

                  <span
                    className={`mt-2 rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedStudent.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {selectedStudent.isActive
                      ? "Active Account"
                      : "Inactive Account"}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail size={19} className="mt-0.5 text-violet-600" />
                    <div>
                      <p className="text-xs text-gray-400">Email address</p>
                      <p className="break-all text-sm font-medium text-gray-800">
                        {selectedStudent.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarDays
                      size={19}
                      className="mt-0.5 text-violet-600"
                    />
                    <div>
                      <p className="text-xs text-gray-400">Registration date</p>
                      <p className="text-sm font-medium text-gray-800">
                        {formatDate(selectedStudent.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck size={19} className="mt-0.5 text-violet-600" />
                    <div>
                      <p className="text-xs text-gray-400">Account role</p>
                      <p className="text-sm font-medium capitalize text-gray-800">
                        {selectedStudent.role}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedStudent)}
                  disabled={updatingStudentId === selectedStudent._id}
                  className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:opacity-60 ${
                    selectedStudent.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {updatingStudentId === selectedStudent._id ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : selectedStudent.isActive ? (
                    <ShieldOff size={17} />
                  ) : (
                    <ShieldCheck size={17} />
                  )}

                  {selectedStudent.isActive
                    ? "Deactivate Account"
                    : "Activate Account"}
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
