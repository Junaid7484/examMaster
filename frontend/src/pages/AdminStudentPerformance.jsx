import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Download,
  Users,
  Target,
  Trophy,
  BookOpen,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  LoaderCircle,
  AlertCircle,
  TrendingUp,
  CalendarDays,
} from "lucide-react";

import api from "../services/api";

const formatNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString("en-IN") : "0";
};

const formatPercentage = (value) => {
  const number = Number(value);
  return `${Number.isFinite(number) ? number.toFixed(1).replace(/\.0$/, "") : "0"}%`;
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Escape CSV values and prevent spreadsheet formula injection.
const escapeCSV = (value) => {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

// Download a CSV file.
const downloadCSV = (filename, headers, rows) => {
  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

const AdminStudentPerformance = () => {
  const [students, setStudents] = useState([]);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalStudents: 0,
  });

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Fetch students.
  const fetchStudents = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await api.get("/attempts/admin/student-performance", {
          params: {
            page,
            limit: 10,
            search: search.trim(),
          },
        });

        const data = response.data?.data || response.data;

        setStudents(Array.isArray(data.students) ? data.students : []);

        setPagination(
          data.pagination || {
            currentPage: page,
            totalPages: 1,
            totalStudents: 0,
          },
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load student performance.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search],
  );

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Open individual student details.
  const openStudentDetails = async (student) => {
    setSelectedStudent(student);
    setStudentDetails(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const response = await api.get(
        `/attempts/admin/student-performance/${student._id}`,
      );

      const data = response.data?.data || response.data;

      setStudentDetails(data);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
          "Unable to load student performance details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Close individual student details.
  const closeStudentDetails = () => {
    setSelectedStudent(null);
    setStudentDetails(null);
    setDetailsError("");
  };

  // STEP 38: Export the currently displayed student page.
  const exportStudentsCSV = () => {
    if (!students.length) return;

    const headers = [
      "Student Name",
      "Email",
      "Account Status",
      "Total Attempts",
      "Average Score (%)",
      "Highest Score (%)",
      "Pass Rate (%)",
      "Last Attempt",
    ];

    const rows = students.map((student) => {
      const performance = student.performance || {};

      return [
        student.name,
        student.email,
        student.isActive === false ? "Inactive" : "Active",
        performance.totalAttempts ?? 0,
        performance.averagePercentage ?? 0,
        performance.highestPercentage ?? 0,
        performance.passRate ?? 0,
        performance.lastAttemptAt
          ? formatDate(performance.lastAttemptAt)
          : "Not available",
      ];
    });

    const date = new Date().toISOString().slice(0, 10);

    downloadCSV(
      `exammaster-student-performance-page-${page}-${date}.csv`,
      headers,
      rows,
    );
  };

  // STEP 39: Export an individual student's complete report.
  const exportIndividualStudentCSV = () => {
    if (!studentDetails || !selectedStudent) return;

    const student = studentDetails.student || selectedStudent;
    const statistics = studentDetails.statistics || {};

    const attempts = Array.isArray(studentDetails.attempts)
      ? studentDetails.attempts
      : [];

    const headers = [
      "Record Type",
      "Student Name",
      "Email",
      "Account Status",
      "Metric",
      "Value",
      "Test Name",
      "Category",
      "Marks Obtained",
      "Total Marks",
      "Percentage",
      "Correct Answers",
      "Incorrect Answers",
      "Unanswered Questions",
      "Result",
      "Date",
    ];

    const rows = [];

    const accountStatus = student.isActive === false ? "Inactive" : "Active";

    // Student profile.
    rows.push([
      "Student Profile",
      student.name,
      student.email,
      accountStatus,
      "Registration Date",
      formatDate(student.createdAt),
    ]);

    // Performance summary.
    const summaryItems = [
      ["Total Attempts", statistics.totalAttempts],
      ["Average Score (%)", statistics.averagePercentage],
      ["Highest Score (%)", statistics.highestPercentage],
      ["Pass Rate (%)", statistics.passRate],
      ["Passed Attempts", statistics.passedAttempts],
      ["Failed Attempts", statistics.failedAttempts],
      ["Correct Answers", statistics.totalCorrectAnswers],
      ["Incorrect Answers", statistics.totalIncorrectAnswers],
      ["Unanswered Questions", statistics.totalUnansweredQuestions],
      ["Marks Obtained", statistics.totalObtainedMarks],
      ["Maximum Available Marks", statistics.totalMaximumMarks],
      ["Last Attempt", formatDate(statistics.lastAttemptAt)],
    ];

    summaryItems.forEach(([metric, value]) => {
      rows.push([
        "Performance Summary",
        student.name,
        student.email,
        accountStatus,
        metric,
        value ?? 0,
      ]);
    });

    // Completed test history.
    attempts.forEach((attempt) => {
      rows.push([
        "Test History",
        student.name,
        student.email,
        accountStatus,
        "",
        "",
        attempt.test?.title || "Test unavailable",
        attempt.test?.category || "General",
        attempt.obtainedMarks ?? 0,
        attempt.totalMarks ?? 0,
        attempt.percentage ?? 0,
        attempt.correctAnswers ?? 0,
        attempt.incorrectAnswers ?? 0,
        attempt.unansweredQuestions ?? 0,
        attempt.isPassed ? "Passed" : "Failed",
        formatDate(attempt.submittedAt),
      ]);
    });

    const safeName =
      (student.name || "student")
        .trim()
        .replace(/[^a-z0-9-_]+/gi, "-")
        .replace(/^-|-$/g, "") || "student";

    const date = new Date().toISOString().slice(0, 10);

    downloadCSV(
      `exammaster-${safeName}-performance-report-${date}.csv`,
      headers,
      rows,
    );
  };

  // Dashboard overview.
  const overview = {
    totalStudents: pagination.totalStudents || 0,

    studentsWithAttempts: students.filter(
      (student) => student.performance?.totalAttempts > 0,
    ).length,

    totalAttempts: students.reduce(
      (total, student) => total + (student.performance?.totalAttempts || 0),
      0,
    ),

    averageScore: (() => {
      const activeStudents = students.filter(
        (student) => student.performance?.totalAttempts > 0,
      );

      if (!activeStudents.length) return 0;

      return (
        activeStudents.reduce(
          (total, student) =>
            total + (student.performance?.averagePercentage || 0),
          0,
        ) / activeStudents.length
      );
    })(),
  };

  const statisticCards = [
    {
      title: "Total Students",
      value: formatNumber(overview.totalStudents),
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Students Attempted",
      value: formatNumber(overview.studentsWithAttempts),
      icon: BookOpen,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Attempts on This Page",
      value: formatNumber(overview.totalAttempts),
      icon: TrendingUp,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Average Student Score",
      value: formatPercentage(overview.averageScore),
      icon: Target,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="w-full space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/students"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-violet-600"
          >
            <ArrowLeft size={16} />
            Back to Student Management
          </Link>

          <p className="mt-5 text-sm font-semibold text-violet-600">
            EXAMMASTER REPORTS
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Student Performance
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor individual student scores, attempts and examination
            progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportStudentsCSV}
            disabled={loading || students.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export Page CSV
          </button>

          <button
            type="button"
            onClick={() => fetchStudents(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statisticCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-gray-900">
                    {card.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Search */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search student by name or email..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <p className="flex items-center text-sm text-gray-500">
            {formatNumber(pagination.totalStudents)} students found
          </p>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Student Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5">
          <h2 className="font-bold text-gray-900">
            Student Performance Records
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Select a student to view their complete examination history.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-violet-600">
            <LoaderCircle size={25} className="animate-spin" />
            Loading student performance...
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={42} className="mx-auto text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-800">
              No students found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try another search or check back when students have registered.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Attempts</th>
                  <th className="px-5 py-4">Average Score</th>
                  <th className="px-5 py-4">Highest Score</th>
                  <th className="px-5 py-4">Pass Rate</th>
                  <th className="px-5 py-4">Last Attempt</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {students.map((student) => {
                  const performance = student.performance || {};

                  return (
                    <tr
                      key={student._id}
                      className="transition hover:bg-violet-50/40"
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
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">
                              {(student.name || "S").charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-900">
                              {student.name}
                            </p>

                            <p className="max-w-56 truncate text-xs text-gray-500">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                        {formatNumber(performance.totalAttempts)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-gray-900">
                          {formatPercentage(performance.averagePercentage)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-violet-700">
                        {formatPercentage(performance.highestPercentage)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                          {formatPercentage(performance.passRate)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatDate(performance.lastAttemptAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => openStudentDetails(student)}
                          className="inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && students.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Page {pagination.currentPage || page} of{" "}
              {pagination.totalPages || 1}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={!pagination.hasPrevPage}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages || 1, current + 1),
                  )
                }
                disabled={!pagination.hasNextPage}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onClick={closeStudentDetails}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Student Performance Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Individual examination report
                </p>
              </div>

              <button
                type="button"
                onClick={closeStudentDetails}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                aria-label="Close student details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              {/* Student Profile */}
              <div className="flex flex-col gap-4 rounded-2xl bg-violet-50 p-5 sm:flex-row sm:items-center">
                {selectedStudent.profileImage ? (
                  <img
                    src={selectedStudent.profileImage}
                    alt={selectedStudent.name}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-200 text-2xl font-bold text-violet-700">
                    {(selectedStudent.name || "S").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedStudent.name}
                  </h3>

                  <p className="mt-1 break-all text-sm text-gray-600">
                    {selectedStudent.email}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    Joined {formatDate(selectedStudent.createdAt)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    selectedStudent.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {selectedStudent.isActive
                    ? "Active Account"
                    : "Inactive Account"}
                </span>
              </div>

              {detailsLoading ? (
                <div className="flex min-h-52 items-center justify-center gap-3 text-violet-600">
                  <LoaderCircle size={25} className="animate-spin" />
                  Loading performance details...
                </div>
              ) : detailsError ? (
                <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                  <AlertCircle size={20} className="mb-2" />

                  {detailsError}

                  <button
                    type="button"
                    onClick={() => openStudentDetails(selectedStudent)}
                    className="ml-2 font-semibold underline"
                  >
                    Try again
                  </button>
                </div>
              ) : studentDetails ? (
                <>
                  {/* Individual Student Report Export */}
                  <div className="flex flex-col gap-3 rounded-xl border border-violet-100 bg-violet-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Individual Student Report
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Download profile, performance statistics and completed
                        test history.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={exportIndividualStudentCSV}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                    >
                      <Download size={17} />
                      Download Student Report
                    </button>
                  </div>

                  {/* Detail Statistics */}
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                      {
                        label: "Total Attempts",
                        value: formatNumber(
                          studentDetails.statistics?.totalAttempts,
                        ),
                        icon: BookOpen,
                      },
                      {
                        label: "Average Score",
                        value: formatPercentage(
                          studentDetails.statistics?.averagePercentage,
                        ),
                        icon: Target,
                      },
                      {
                        label: "Highest Score",
                        value: formatPercentage(
                          studentDetails.statistics?.highestPercentage,
                        ),
                        icon: Trophy,
                      },
                      {
                        label: "Pass Rate",
                        value: formatPercentage(
                          studentDetails.statistics?.passRate,
                        ),
                        icon: TrendingUp,
                      },
                      {
                        label: "Passed",
                        value: formatNumber(
                          studentDetails.statistics?.passedAttempts,
                        ),
                        icon: CheckCircle2,
                      },
                      {
                        label: "Failed",
                        value: formatNumber(
                          studentDetails.statistics?.failedAttempts,
                        ),
                        icon: XCircle,
                      },
                      {
                        label: "Correct Answers",
                        value: formatNumber(
                          studentDetails.statistics?.totalCorrectAnswers,
                        ),
                        icon: CheckCircle2,
                      },
                      {
                        label: "Incorrect Answers",
                        value: formatNumber(
                          studentDetails.statistics?.totalIncorrectAnswers,
                        ),
                        icon: XCircle,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className="rounded-xl border border-gray-100 bg-white p-4"
                        >
                          <Icon size={19} className="text-violet-600" />

                          <p className="mt-3 text-xs text-gray-500">
                            {item.label}
                          </p>

                          <p className="mt-1 text-xl font-bold text-gray-900">
                            {item.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Marks Summary */}
                  <div className="rounded-xl border border-gray-100 p-5">
                    <h3 className="font-bold text-gray-900">Marks Summary</h3>

                    <div className="mt-4 flex flex-wrap gap-8">
                      <div>
                        <p className="text-xs text-gray-500">Marks Obtained</p>

                        <p className="mt-1 text-xl font-bold text-violet-700">
                          {formatNumber(
                            studentDetails.statistics?.totalObtainedMarks,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Maximum Available Marks
                        </p>

                        <p className="mt-1 text-xl font-bold text-gray-900">
                          {formatNumber(
                            studentDetails.statistics?.totalMaximumMarks,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Unanswered Questions
                        </p>

                        <p className="mt-1 text-xl font-bold text-gray-900">
                          {formatNumber(
                            studentDetails.statistics?.totalUnansweredQuestions,
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Test History */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <CalendarDays size={20} className="text-violet-600" />

                      <h3 className="font-bold text-gray-900">
                        Completed Test History
                      </h3>
                    </div>

                    {studentDetails.attempts?.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-gray-100">
                        <table className="w-full min-w-[700px] text-left">
                          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                            <tr>
                              <th className="px-4 py-3">Test</th>
                              <th className="px-4 py-3">Score</th>
                              <th className="px-4 py-3">Percentage</th>
                              <th className="px-4 py-3">Correct</th>
                              <th className="px-4 py-3">Date</th>
                              <th className="px-4 py-3">Result</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {studentDetails.attempts.map((attempt) => (
                              <tr key={attempt._id}>
                                <td className="px-4 py-3">
                                  <p className="font-semibold text-gray-900">
                                    {attempt.test?.title || "Test unavailable"}
                                  </p>

                                  <p className="mt-1 text-xs text-gray-500">
                                    {attempt.test?.category || "General"}
                                  </p>
                                </td>

                                <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                  {formatNumber(attempt.obtainedMarks)} /{" "}
                                  {formatNumber(attempt.totalMarks)}
                                </td>

                                <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                  {formatPercentage(attempt.percentage)}
                                </td>

                                <td className="px-4 py-3 text-sm text-gray-700">
                                  {formatNumber(attempt.correctAnswers)}
                                </td>

                                <td className="px-4 py-3 text-sm text-gray-500">
                                  {formatDate(attempt.submittedAt)}
                                </td>

                                <td className="px-4 py-3">
                                  <span
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                      attempt.isPassed
                                        ? "bg-green-50 text-green-700"
                                        : "bg-red-50 text-red-700"
                                    }`}
                                  >
                                    {attempt.isPassed ? "Passed" : "Failed"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-gray-100 p-8 text-center">
                        <BookOpen size={35} className="mx-auto text-gray-300" />

                        <p className="mt-3 text-sm text-gray-500">
                          This student has not completed any tests yet.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudentPerformance;
