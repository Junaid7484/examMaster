import {
  CalendarDays,
  Trophy,
  XCircle,
  Eye,
  ClipboardList,
  CheckCircle2,
  XOctagon,
  CircleHelp,
  Clock,
} from "lucide-react";

import { Link } from "react-router-dom";

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const TestHistory = ({ attempts = [] }) => {
  const completedAttempts = attempts
    .filter(
      (attempt) =>
        attempt.status === "submitted" || attempt.status === "expired",
    )
    .sort(
      (a, b) =>
        new Date(b.submittedAt || b.updatedAt || b.createdAt || 0) -
        new Date(a.submittedAt || a.updatedAt || a.createdAt || 0),
    );

  if (completedAttempts.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <ClipboardList size={42} className="mx-auto text-violet-400" />

        <h3 className="mt-4 text-lg font-bold text-gray-900">
          No Test History Yet
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Your completed examinations will appear here.
        </p>

        <Link
          to="/tests"
          className="mt-5 inline-flex rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800"
        >
          Explore Tests
        </Link>
      </div>
    );
  }

  const passedCount = completedAttempts.filter(
    (attempt) => attempt.isPassed,
  ).length;

  const failedCount = completedAttempts.length - passedCount;

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-100 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">
              Test History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review your previous examination performance.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-700">
            <ClipboardList size={16} />
            {completedAttempts.length} Completed
          </span>
        </div>

        {/* Summary */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-violet-50 p-4">
            <p className="text-xs font-medium text-gray-500">Total Completed</p>
            <h3 className="mt-2 text-2xl font-extrabold text-violet-700">
              {completedAttempts.length}
            </h3>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-xs font-medium text-gray-500">Passed</p>
            <h3 className="mt-2 text-2xl font-extrabold text-emerald-700">
              {passedCount}
            </h3>
          </div>

          <div className="col-span-2 rounded-xl bg-red-50 p-4 sm:col-span-1">
            <p className="text-xs font-medium text-gray-500">Not Passed</p>
            <h3 className="mt-2 text-2xl font-extrabold text-red-700">
              {failedCount}
            </h3>
          </div>
        </div>
      </div>

      {/* History list */}
      <div className="divide-y divide-gray-100">
        {completedAttempts.map((attempt) => {
          const passed = Boolean(attempt.isPassed);
          const expired = attempt.status === "expired";
          const test = attempt.test || {};

          return (
            <div
              key={attempt._id}
              className="p-5 transition hover:bg-violet-50/40 sm:p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                {/* Test information */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-gray-900">
                      {test.title || test.name || "Examination"}
                    </h3>

                    {expired && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                        Time Expired
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-gray-500">
                    {test.category || test.subject || "General"}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={14} />
                      {formatDate(
                        attempt.submittedAt ||
                          attempt.updatedAt ||
                          attempt.createdAt,
                      )}
                    </span>

                    <span>
                      Marks: {attempt.obtainedMarks ?? 0} /{" "}
                      {attempt.totalMarks ?? 0}
                    </span>

                    {attempt.timeTaken > 0 && (
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {Math.floor(attempt.timeTaken / 60)} min taken
                      </span>
                    )}
                  </div>

                  {/* Answer statistics */}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={14} />
                      {attempt.correctAnswers ?? 0} Correct
                    </span>

                    <span className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                      <XOctagon size={14} />
                      {attempt.incorrectAnswers ?? 0} Incorrect
                    </span>

                    <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                      <CircleHelp size={14} />
                      {attempt.unansweredQuestions ?? 0} Unanswered
                    </span>
                  </div>
                </div>

                {/* Score and action */}
                <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 sm:justify-start lg:border-0 lg:pt-0">
                  <div>
                    <p className="text-2xl font-extrabold text-violet-700">
                      {Number(attempt.percentage || 0).toFixed(1)}%
                    </p>

                    <span
                      className={`mt-1 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        passed
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {passed ? <Trophy size={13} /> : <XCircle size={13} />}

                      {passed ? "Passed" : "Failed"}
                    </span>
                  </div>

                  <Link
                    to={`/student/results/${attempt._id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                  >
                    <Eye size={16} />
                    View Result
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TestHistory;
