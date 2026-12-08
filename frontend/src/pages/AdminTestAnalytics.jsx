import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  XCircle,
  Target,
  TrendingUp,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Trophy,
  Users,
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

const getArray = (value) => (Array.isArray(value) ? value : []);

const AdminTestAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/attempts/admin/analytics");
      const data = response.data?.data || response.data;

      setAnalytics(data || {});
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load test analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const overview = analytics?.overview || {};

  const totalAttempts = Number(overview.totalAttempts) || 0;
  const passedAttempts = Number(overview.passedAttempts) || 0;
  const failedAttempts = Number(overview.failedAttempts) || 0;

  const calculatedPassRate =
    totalAttempts > 0 ? (passedAttempts / totalAttempts) * 100 : 0;

  const calculatedFailureRate =
    totalAttempts > 0 ? (failedAttempts / totalAttempts) * 100 : 0;

  const passRate = Number.isFinite(Number(overview.passRate))
    ? Number(overview.passRate)
    : calculatedPassRate;

  const failureRate = Number.isFinite(Number(overview.failureRate))
    ? Number(overview.failureRate)
    : calculatedFailureRate;

  const statisticCards = [
    {
      title: "Total Attempts",
      value: formatNumber(totalAttempts),
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Average Score",
      value: formatPercentage(overview.averageScore),
      icon: Target,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Passed Attempts",
      value: formatNumber(passedAttempts),
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Failed Attempts",
      value: formatNumber(failedAttempts),
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Pass Rate",
      value: formatPercentage(passRate),
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Failure Rate",
      value: formatPercentage(failureRate),
      icon: BarChart3,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const mostAttemptedTests = getArray(analytics?.mostAttemptedTests);
  const highestScoringTests = getArray(analytics?.highestScoringTests);
  const testPerformance = getArray(analytics?.testPerformance);

  const PerformanceTable = ({ title, tests, metric, metricLabel }) => (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-5 py-5">
        <h2 className="font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{metricLabel}</p>
      </div>

      {tests.length === 0 ? (
        <div className="p-8 text-center">
          <BookOpen size={32} className="mx-auto text-gray-300" />
          <p className="mt-3 text-sm text-gray-500">
            No completed test attempts yet.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {tests.map((test, index) => {
            const metricValue = Number(test[metric]) || 0;

            return (
              <div
                key={test.testId || `${test.title}-${index}`}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-sm font-bold text-violet-600">
                    {index + 1}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {test.title || "Untitled Test"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {test.category || "General"} •{" "}
                      {formatNumber(test.totalAttempts)} attempts
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-bold text-gray-900">
                    {metric === "averageScore" || metric === "passRate"
                      ? formatPercentage(metricValue)
                      : formatNumber(metricValue)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {metric === "averageScore"
                      ? "Average score"
                      : metric === "passRate"
                        ? "Pass rate"
                        : "Attempts"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );

  if (loading && !analytics) {
    return (
      <div className="flex min-h-72 items-center justify-center gap-3 text-violet-600">
        <LoaderCircle size={25} className="animate-spin" />
        Loading analytics...
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
        <AlertCircle size={38} className="mx-auto text-red-500" />

        <h2 className="mt-3 font-bold text-gray-900">
          Unable to load analytics
        </h2>

        <p className="mt-2 text-sm text-gray-500">{error}</p>

        <button
          type="button"
          onClick={() => fetchAnalytics()}
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mt-5 text-sm font-semibold text-violet-600">
            EXAMMASTER REPORTS
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Test Analytics
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor student performance and examination statistics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh Analytics"}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Overview Cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            Performance Overview
          </h2>
          <p className="text-sm text-gray-500">
            Summary of completed student test attempts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statisticCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>
                    <h3 className="mt-2 text-3xl font-bold text-gray-900">
                      {card.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pass / Fail Distribution */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-gray-900">
              Pass and Fail Distribution
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Distribution across completed attempts.
            </p>
          </div>

          <span className="text-sm font-semibold text-gray-600">
            {formatNumber(totalAttempts)} attempts
          </span>
        </div>

        <div className="mt-6 flex h-4 w-full overflow-hidden rounded-full bg-gray-100">
          {totalAttempts > 0 && (
            <>
              <div
                className="bg-green-500 transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, passRate))}%`,
                }}
              />
              <div
                className="bg-red-400 transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, failureRate))}%`,
                }}
              />
            </>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green-500" />
            <span className="text-sm text-gray-600">
              Passed: {formatNumber(passedAttempts)} (
              {formatPercentage(passRate)})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="text-sm text-gray-600">
              Failed: {formatNumber(failedAttempts)} (
              {formatPercentage(failureRate)})
            </span>
          </div>
        </div>
      </section>

      {/* Answer Statistics */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Correct Answers</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {formatNumber(overview.totalCorrectAnswers)}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <XCircle size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Incorrect Answers</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {formatNumber(overview.totalIncorrectAnswers)}
              </h3>
            </div>
          </div>
        </div>
      </section>

      {/* Performance Rankings */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PerformanceTable
          title="Most Attempted Tests"
          tests={mostAttemptedTests}
          metric="totalAttempts"
          metricLabel="Ranked by student participation"
        />

        <PerformanceTable
          title="Highest Scoring Tests"
          tests={highestScoringTests}
          metric="averageScore"
          metricLabel="Ranked by average student score"
        />
      </section>

      {/* Complete Test Performance */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <Trophy className="text-violet-600" size={22} />
            <div>
              <h2 className="font-bold text-gray-900">
                Complete Test Performance
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Performance breakdown for every test with completed attempts.
              </p>
            </div>
          </div>
        </div>

        {testPerformance.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen size={40} className="mx-auto text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-800">
              No performance data yet
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Statistics will appear after students complete tests.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4">Test</th>
                  <th className="px-6 py-4">Attempts</th>
                  <th className="px-6 py-4">Average Score</th>
                  <th className="px-6 py-4">Pass Rate</th>
                  <th className="px-6 py-4">Passed</th>
                  <th className="px-6 py-4">Failed</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {testPerformance.map((test, index) => (
                  <tr
                    key={test.testId || `${test.title}-${index}`}
                    className="hover:bg-violet-50/40"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">
                        {test.title || "Untitled Test"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {test.category || "General"}
                        {test.subject ? ` • ${test.subject}` : ""}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-700">
                      {formatNumber(test.totalAttempts)}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {formatPercentage(test.averageScore)}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                        {formatPercentage(test.passRate)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-green-600">
                      {formatNumber(test.passedAttempts)}
                    </td>

                    <td className="px-6 py-4 text-sm text-red-600">
                      {formatNumber(test.failedAttempts)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminTestAnalytics;
