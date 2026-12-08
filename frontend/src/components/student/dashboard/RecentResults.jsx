import { ArrowRight, FileText, Trophy, CalendarDays } from "lucide-react";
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

const RecentResults = ({ attempts = [] }) => {
  const results = attempts
    .filter(
      (attempt) =>
        attempt.status === "submitted" || attempt.status === "expired",
    )
    .sort((a, b) => {
      const dateA = new Date(
        a.submittedAt || a.updatedAt || a.createdAt || 0,
      ).getTime();

      const dateB = new Date(
        b.submittedAt || b.updatedAt || b.createdAt || 0,
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 4)
    .map((attempt) => {
      const obtainedMarks = Number(attempt.obtainedMarks ?? 0);
      const totalMarks = Number(attempt.totalMarks ?? 0);

      const percentage =
        attempt.percentage !== null &&
        attempt.percentage !== undefined &&
        Number.isFinite(Number(attempt.percentage))
          ? Number(attempt.percentage)
          : totalMarks > 0
            ? (obtainedMarks / totalMarks) * 100
            : 0;

      return {
        id: attempt._id || attempt.id,
        title: attempt.test?.title || attempt.test?.name || "Test Attempt",
        date: formatDate(
          attempt.submittedAt || attempt.updatedAt || attempt.createdAt,
        ),
        score: Math.round(percentage),
        obtainedMarks,
        totalMarks,
        status: attempt.status,
      };
    });

  return (
    <section className="min-w-0 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900">
            Recent Test Results
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review your latest performance.
          </p>
        </div>

        <Link
          to="/student/performance"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-violet-700 transition hover:text-violet-900"
        >
          View All <ArrowRight size={16} />
        </Link>
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-violet-200 px-4 py-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <FileText size={23} />
          </div>

          <h3 className="font-bold text-gray-800">No test results yet</h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Complete your first test to see your results here.
          </p>

          <Link
            to="/tests"
            className="mt-5 inline-flex rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-800"
          >
            Find a Test
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((result) => (
            <div
              key={result.id}
              className="flex min-w-0 flex-col gap-3 rounded-xl bg-violet-50 p-4 transition hover:bg-violet-100/70 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-1 shrink-0 rounded-lg bg-white p-2 text-violet-700">
                  <FileText size={19} />
                </div>

                <div className="min-w-0">
                  <h3 className="break-words font-bold text-gray-800">
                    {result.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={13} />
                      {result.date}
                    </span>

                    {result.totalMarks > 0 && (
                      <span>
                        {result.obtainedMarks} / {result.totalMarks} marks
                      </span>
                    )}

                    {result.status === "expired" && (
                      <span className="rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-700">
                        Expired
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-violet-700">
                    {result.score}%
                  </p>
                  <p className="text-xs text-gray-500">Score</p>
                </div>

                <Link
                  to={`/student/results/${result.id}`}
                  aria-label={`View result for ${result.title}`}
                  className="rounded-lg bg-white p-2 text-violet-700 shadow-sm transition hover:bg-violet-700 hover:text-white"
                >
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-5 flex items-center gap-2 border-t border-violet-100 pt-4 text-xs text-gray-500">
          <Trophy size={15} className="text-amber-500" />
          Showing your {results.length} most recent completed results.
        </div>
      )}
    </section>
  );
};

export default RecentResults;
