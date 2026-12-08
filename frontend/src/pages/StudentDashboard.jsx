import { useCallback, useEffect, useState } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";

import api from "../services/api";

import WelcomeBanner from "../components/student/dashboard/WelcomeBanner";
import DashboardStats from "../components/student/dashboard/DashboardStats";
import RecentResults from "../components/student/dashboard/RecentResults";
import UpcomingTests from "../components/student/dashboard/UpcomingTests";
import TestHistory from "../components/student/dashboard/TestHistory";
import PerformanceAnalytics from "../components/student/dashboard/PerformanceAnalytics";
import RecommendedTests from "../components/student/dashboard/RecommendedTests";

const StudentDashboard = () => {
  const [attempts, setAttempts] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const fetchTestHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await api.get("/attempts/my-attempts");
      const data = response.data?.data || response.data;

      const history = Array.isArray(data)
        ? data
        : Array.isArray(data?.attempts)
          ? data.attempts
          : [];

      setAttempts(history);
    } catch (error) {
      setHistoryError(
        error.response?.data?.message ||
          "Unable to load your test history. Please try again.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTestHistory();
  }, [fetchTestHistory]);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <WelcomeBanner />

      {historyLoading ? (
        <div className="rounded-2xl border border-violet-100 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-700" />

          <p className="mt-4 text-sm font-medium text-gray-600">
            Loading your dashboard data...
          </p>
        </div>
      ) : historyError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
            <AlertCircle className="h-8 w-8 shrink-0 text-red-500" />

            <div className="flex-1">
              <h3 className="font-bold text-red-800">
                Unable to load dashboard data
              </h3>
              <p className="mt-1 text-sm text-red-700">{historyError}</p>
            </div>

            <button
              type="button"
              onClick={fetchTestHistory}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Dashboard Statistics */}
          <DashboardStats attempts={attempts} />

          {/* Recent Results and Upcoming Tests */}
          <div className="grid gap-6 xl:grid-cols-2">
            <RecentResults attempts={attempts} />
            <UpcomingTests attempts={attempts} />
          </div>

          {/* Student Performance Analytics */}
          <PerformanceAnalytics attempts={attempts} />

          {/* Personalized Test Recommendations */}
          <RecommendedTests attempts={attempts} />

          {/* Student Test History */}
          <TestHistory attempts={attempts} />
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
