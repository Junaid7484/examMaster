import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";
import PerformanceAnalytics from "../components/student/dashboard/PerformanceAnalytics";
import PerformanceReport from "../components/student/dashboard/PerformanceReport";

const StudentPerformance = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAttempts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/attempts/my-attempts");
      const data = response.data?.data || response.data;

      const attemptList = Array.isArray(data)
        ? data
        : data.attempts || data.results || [];

      setAttempts(attemptList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your performance data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAttempts();
  }, [fetchAttempts]);

  return (
    <div className="w-full space-y-7">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/student/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 transition hover:text-violet-800"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            My Performance
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review your test scores, accuracy and learning progress.
          </p>
        </div>

        {/* Report and Refresh Actions */}
        <div className="flex flex-wrap gap-3">
          <PerformanceReport attempts={attempts} />

          <button
            type="button"
            onClick={fetchAttempts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={fetchAttempts}
            className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading and Performance Analytics */}
      {loading ? (
        <div className="flex min-h-80 items-center justify-center rounded-2xl border border-violet-100 bg-white">
          <div className="text-center">
            <LoaderCircle
              size={38}
              className="mx-auto animate-spin text-violet-600"
            />

            <p className="mt-3 text-sm font-medium text-gray-500">
              Loading your performance...
            </p>
          </div>
        </div>
      ) : (
        <PerformanceAnalytics attempts={attempts} />
      )}
    </div>
  );
};

export default StudentPerformance;
