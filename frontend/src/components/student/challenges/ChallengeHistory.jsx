import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  RefreshCw,
  LoaderCircle,
  History,
  Target,
  AlertCircle,
} from "lucide-react";

import api from "../../../services/api";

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

const ChallengeHistory = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/daily-challenges/history");
      const data = response.data?.data || response.data;

      setAttempts(
        Array.isArray(data) ? data : data.attempts || data.history || [],
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your challenge history.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="w-full space-y-7">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-violet-700 to-purple-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <History size={28} />
          </div>

          <div>
            <p className="text-sm font-medium text-violet-100">
              Your Learning Journey
            </p>

            <h1 className="text-2xl font-bold sm:text-3xl">
              Daily Challenge History
            </h1>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-sm leading-6 text-violet-100">
          Review your previous challenges, track your scores and see how your
          preparation is improving.
        </p>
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
            onClick={fetchHistory}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-violet-100 bg-white">
          <div className="text-center">
            <LoaderCircle
              size={36}
              className="mx-auto animate-spin text-violet-600"
            />

            <p className="mt-3 text-sm font-medium text-gray-500">
              Loading your challenge history...
            </p>
          </div>
        </div>
      ) : attempts.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-violet-100 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
            <CalendarDays size={32} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            No Challenge History Yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Complete your first Daily Challenge to see your scores and progress
            here.
          </p>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Challenges Completed
                </p>

                <Trophy className="text-violet-600" size={22} />
              </div>

              <p className="mt-3 text-3xl font-bold text-gray-900">
                {attempts.length}
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Average Score
                </p>

                <Target className="text-violet-600" size={22} />
              </div>

              <p className="mt-3 text-3xl font-bold text-gray-900">
                {(
                  attempts.reduce(
                    (total, attempt) => total + Number(attempt.percentage || 0),
                    0,
                  ) / attempts.length
                ).toFixed(1)}
                <span className="ml-1 text-lg text-gray-500">%</span>
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Total Correct Answers
                </p>

                <CheckCircle2 className="text-emerald-600" size={22} />
              </div>

              <p className="mt-3 text-3xl font-bold text-gray-900">
                {attempts.reduce(
                  (total, attempt) =>
                    total + Number(attempt.correctAnswers || 0),
                  0,
                )}
              </p>
            </div>
          </div>

          {/* History Cards */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Previous Attempts
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Your completed daily challenges.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchHistory}
                className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {attempts.map((attempt) => {
              const challenge = attempt.challenge || {};
              const percentage = Number(attempt.percentage || 0);

              return (
                <article
                  key={attempt._id}
                  className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    {/* Challenge Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                          {challenge.category || "Daily Challenge"}
                        </span>

                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                          {challenge.difficulty || "Difficulty unavailable"}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-gray-900">
                        {challenge.title || "Daily Challenge"}
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={15} />
                          Challenge: {formatDate(challenge.date)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={15} />
                          Completed: {formatDate(attempt.completedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="flex items-center justify-between gap-5 border-t border-gray-100 pt-4 lg:min-w-64 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <div>
                        <p className="text-xs font-medium text-gray-500">
                          Your Score
                        </p>

                        <p className="mt-1 text-2xl font-bold text-violet-700">
                          {percentage.toFixed(1)}%
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {attempt.obtainedMarks ?? 0} /{" "}
                          {attempt.totalMarks ?? 0} marks
                        </p>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ${
                          percentage >= 40
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {percentage >= 40 ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <XCircle size={16} />
                        )}

                        {percentage >= 40 ? "Good effort" : "Keep Practising"}
                      </div>
                    </div>
                  </div>

                  {/* Answer Statistics */}
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-gray-100 pt-5 sm:grid-cols-3">
                    <div className="rounded-xl bg-emerald-50 p-3">
                      <p className="text-xs text-emerald-700">
                        Correct Answers
                      </p>

                      <p className="mt-1 text-xl font-bold text-emerald-800">
                        {attempt.correctAnswers ?? 0}
                      </p>
                    </div>

                    <div className="rounded-xl bg-red-50 p-3">
                      <p className="text-xs text-red-700">Incorrect Answers</p>

                      <p className="mt-1 text-xl font-bold text-red-800">
                        {attempt.incorrectAnswers ?? 0}
                      </p>
                    </div>

                    <div className="col-span-2 rounded-xl bg-gray-50 p-3 sm:col-span-1">
                      <p className="text-xs text-gray-600">Unanswered</p>

                      <p className="mt-1 text-xl font-bold text-gray-800">
                        {attempt.unansweredQuestions ?? 0}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ChallengeHistory;
