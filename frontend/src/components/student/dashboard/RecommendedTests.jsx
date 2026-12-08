import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Clock,
  BookOpen,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Target,
  TrendingUp,
  Brain,
} from "lucide-react";

import api from "../../../services/api";

const normalize = (value) =>
  String(value || "General")
    .trim()
    .toLowerCase();

const getTestId = (test) => String(test?._id || test?.id || test || "");

const getRecommendedDifficulty = (score) => {
  if (score < 40) return "Beginner";
  if (score < 70) return "Intermediate";
  return "Advanced";
};

const RecommendedTests = ({ attempts = [] }) => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tests", {
        params: { page: 1, limit: 50 },
      });

      const data = response.data?.data || response.data;

      const testList = Array.isArray(data)
        ? data
        : data?.tests || data?.results || [];

      setTests(Array.isArray(testList) ? testList : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load recommended tests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const recommendations = useMemo(() => {
    const subjectScores = {};

    const completedAttempts = attempts.filter(
      (attempt) =>
        attempt.status === "submitted" || attempt.status === "expired",
    );

    completedAttempts.forEach((attempt) => {
      const subject = normalize(
        attempt.test?.subject || attempt.test?.category || "General",
      );

      const percentage = Number(attempt.percentage);

      if (!Number.isFinite(percentage)) return;

      if (!subjectScores[subject]) {
        subjectScores[subject] = {
          total: 0,
          count: 0,
        };
      }

      subjectScores[subject].total += percentage;
      subjectScores[subject].count += 1;
    });

    const subjectPerformance = Object.entries(subjectScores)
      .map(([subject, data]) => ({
        subject,
        average: data.total / data.count,
      }))
      .sort((a, b) => a.average - b.average);

    const weakestSubject = subjectPerformance[0];

    const recommendedDifficulty = weakestSubject
      ? getRecommendedDifficulty(weakestSubject.average)
      : "Beginner";

    const attemptedTestIds = new Set(
      attempts.map((attempt) => getTestId(attempt.test)).filter(Boolean),
    );

    const availableTests = tests.filter(
      (test) => test._id && !attemptedTestIds.has(getTestId(test)),
    );

    const rankedTests = availableTests
      .map((test) => {
        const subject = normalize(test.subject);
        const category = normalize(test.category);
        const difficulty = normalize(test.difficulty);

        let score = 0;
        let reason = "Recommended for your practice";

        const matchesSubject =
          weakestSubject &&
          (subject === weakestSubject.subject ||
            category === weakestSubject.subject);

        const matchesDifficulty =
          difficulty === normalize(recommendedDifficulty);

        if (matchesSubject && matchesDifficulty) {
          score = 120;
          reason = "Matches your weak subject and recommended difficulty";
        } else if (matchesSubject) {
          score = 100;
          reason = "Matches your improvement subject";
        } else if (matchesDifficulty) {
          score = 60;
          reason = "Matches your recommended difficulty";
        }

        return {
          ...test,
          recommendationScore: score,
          recommendationReason: reason,
        };
      })
      .sort((a, b) => {
        if (b.recommendationScore !== a.recommendationScore) {
          return b.recommendationScore - a.recommendationScore;
        }

        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      });

    let reason =
      "Start practising with these tests to build your performance history.";

    if (weakestSubject) {
      reason =
        `Your average score in ${weakestSubject.subject} is ` +
        `${Math.round(weakestSubject.average)}%. ` +
        `We recommend ${recommendedDifficulty.toLowerCase()} tests to help you improve.`;
    }

    return {
      weakestSubject,
      recommendedDifficulty,
      selectedTests: rankedTests.slice(0, 3),
      reason,
      completedCount: completedAttempts.length,
    };
  }, [attempts, tests]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-violet-100 p-2 text-violet-700">
              <Sparkles size={20} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Recommended Tests
            </h2>
          </div>

          <p className="mt-2 max-w-2xl text-sm text-gray-500">
            {recommendations.reason}
          </p>
        </div>

        <Link
          to="/tests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 transition hover:text-violet-800"
        >
          Explore All Tests
          <ArrowRight size={16} />
        </Link>
      </div>

      {recommendations.weakestSubject && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-4">
            <div className="rounded-xl bg-white p-2 text-violet-700">
              <Target size={20} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
                Improvement area
              </p>

              <p className="font-bold capitalize text-gray-900">
                {recommendations.weakestSubject.subject}
              </p>
            </div>

            <div className="ml-auto text-right">
              <p className="text-xs text-gray-500">Average</p>

              <p className="text-xl font-extrabold text-violet-700">
                {Math.round(recommendations.weakestSubject.average)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
            <div className="rounded-xl bg-white p-2 text-indigo-700">
              <Brain size={20} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                Recommended level
              </p>

              <p className="font-bold text-gray-900">
                {recommendations.recommendedDifficulty}
              </p>
            </div>

            <div className="ml-auto text-indigo-600">
              <TrendingUp size={22} />
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-40 items-center justify-center rounded-2xl border border-violet-100 bg-white">
          <LoaderCircle size={30} className="animate-spin text-violet-600" />
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            type="button"
            onClick={fetchTests}
            className="inline-flex items-center gap-1 text-sm font-semibold text-red-700 hover:text-red-900"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      ) : recommendations.selectedTests.length === 0 ? (
        <div className="rounded-2xl border border-violet-100 bg-white p-8 text-center">
          <BookOpen size={34} className="mx-auto text-violet-500" />

          <h3 className="mt-3 font-bold text-gray-900">
            No new tests available
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Check back when new tests are published.
          </p>

          <Link
            to="/tests"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-violet-600 hover:text-violet-800"
          >
            Browse all tests
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {recommendations.selectedTests.map((test) => (
            <div
              key={test._id}
              className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <span className="rounded-lg bg-violet-50 px-3 py-1 text-xs font-bold capitalize text-violet-700">
                  {test.category || test.subject || "General"}
                </span>

                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    test.accessType === "paid"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {test.accessType === "paid"
                    ? `Paid · ₹${test.price || 0}`
                    : "Free"}
                </span>
              </div>

              <h3 className="mt-4 line-clamp-2 text-lg font-bold text-gray-900">
                {test.title}
              </h3>

              <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-500">
                {test.description || "Practise and improve your skills."}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock size={15} />
                  {test.duration || 0} min
                </span>

                <span className="flex items-center gap-1">
                  <BookOpen size={15} />
                  {test.questions?.length || 0} Questions
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                <TrendingUp size={15} />
                {test.recommendationReason}
              </div>

              <Link
                to={`/student/tests/${test._id}`}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
              >
                View Test
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecommendedTests;
