import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileQuestion,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../../services/api";

const formatDuration = (minutes) => {
  const value = Number(minutes);

  if (!Number.isFinite(value) || value <= 0) {
    return "Duration unavailable";
  }

  if (value < 60) {
    return `${value} minutes`;
  }

  const hours = Math.floor(value / 60);
  const remainingMinutes = value % 60;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
};

const formatPrice = (price) => {
  const value = Number(price);

  return `₹${(Number.isFinite(value) ? value : 0).toLocaleString("en-IN")}`;
};

const getTestId = (test) => {
  if (!test) return "";

  if (typeof test === "object") {
    return String(test._id || test.id || "");
  }

  return String(test);
};

const UpcomingTests = ({ attempts = [] }) => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tests", {
        params: {
          page: 1,
          limit: 50,
        },
      });

      const data = response.data?.data || response.data;

      const availableTests = Array.isArray(data)
        ? data
        : Array.isArray(data?.tests)
          ? data.tests
          : [];

      setTests(availableTests);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load available tests. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const recommendedTests = useMemo(() => {
    const attemptedTestIds = new Set(
      attempts
        .map((attempt) => getTestId(attempt.test || attempt.testId))
        .filter(Boolean),
    );

    return tests
      .filter((test) => {
        const testId = getTestId(test);

        return (
          testId &&
          test.isActive !== false &&
          test.status === "published" &&
          !attemptedTestIds.has(testId)
        );
      })
      .slice(0, 4);
  }, [tests, attempts]);

  return (
    <section className="min-w-0 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900">
            Upcoming Tests
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Discover available tests and keep improving.
          </p>
        </div>

        <BookOpen className="shrink-0 text-violet-600" size={23} />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <LoaderCircle className="animate-spin text-violet-600" size={30} />

          <p className="mt-3 text-sm text-gray-500">
            Loading available tests...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center">
          <AlertCircle className="mx-auto text-red-500" size={25} />

          <p className="mt-2 text-sm font-medium text-red-700">{error}</p>

          <button
            type="button"
            onClick={fetchTests}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : recommendedTests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-violet-200 px-4 py-10 text-center">
          <BookOpen className="mx-auto mb-3 text-violet-500" size={30} />

          <h3 className="font-bold text-gray-800">No new tests available</h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            You've attempted all currently available tests, or no new tests have
            been published yet.
          </p>

          <Link
            to="/tests"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-800"
          >
            Explore All Tests
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {recommendedTests.map((test) => {
              const isPaid = test.accessType === "paid";

              const category = test.category || test.subject || "General";

              const questionCount = Array.isArray(test.questions)
                ? test.questions.length
                : Number(test.totalQuestions || 0);

              return (
                <div
                  key={test._id}
                  className="rounded-xl border border-gray-100 p-4 transition duration-200 hover:border-violet-200 hover:bg-violet-50/50"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-bold text-violet-600">
                        {category}
                      </span>

                      <h3 className="mt-2 break-words font-bold text-gray-900">
                        {test.title || "Untitled Test"}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={14} />
                          {formatDuration(test.duration)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <FileQuestion size={14} />
                          {questionCount > 0
                            ? `${questionCount} questions`
                            : "Question count unavailable"}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {test.difficulty && (
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            {test.difficulty}
                          </span>
                        )}

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            isPaid
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {isPaid
                            ? `Paid · ${formatPrice(test.price)}`
                            : "Free"}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/student/tests/${test._id}`}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-800 sm:w-auto"
                    >
                      Start Test
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            to="/tests"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-violet-700 transition hover:text-violet-900"
          >
            Browse All Tests
            <ArrowRight size={16} />
          </Link>
        </>
      )}
    </section>
  );
};

export default UpcomingTests;
