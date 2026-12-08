import {
  TrendingUp,
  TrendingDown,
  Target,
  Trophy,
  ClipboardCheck,
  BarChart3,
  CheckCircle2,
  XCircle,
  CircleHelp,
  BookOpen,
  Activity,
} from "lucide-react";

const PerformanceAnalytics = ({ attempts = [] }) => {
  // Only completed attempts
  const completedAttempts = attempts.filter(
    (attempt) => attempt.status === "submitted" || attempt.status === "expired",
  );

  // Sort attempts chronologically
  const sortedAttempts = [...completedAttempts].sort(
    (a, b) =>
      new Date(a.submittedAt || a.createdAt || 0) -
      new Date(b.submittedAt || b.createdAt || 0),
  );

  const totalTests = completedAttempts.length;

  const getNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  };

  // Score calculations
  const scores = completedAttempts.map((attempt) =>
    getNumber(attempt.percentage),
  );

  const averageScore = totalTests
    ? scores.reduce((sum, score) => sum + score, 0) / totalTests
    : 0;

  const highestScore = totalTests ? Math.max(...scores) : 0;
  const lowestScore = totalTests ? Math.min(...scores) : 0;

  const passedTests = completedAttempts.filter(
    (attempt) => attempt.isPassed === true,
  ).length;

  const failedTests = totalTests - passedTests;

  const passRate = totalTests ? (passedTests / totalTests) * 100 : 0;

  // Question calculations
  const totalCorrect = completedAttempts.reduce(
    (sum, attempt) => sum + getNumber(attempt.correctAnswers),
    0,
  );

  const totalIncorrect = completedAttempts.reduce(
    (sum, attempt) => sum + getNumber(attempt.incorrectAnswers),
    0,
  );

  const totalUnanswered = completedAttempts.reduce(
    (sum, attempt) => sum + getNumber(attempt.unansweredQuestions),
    0,
  );

  const totalAttempted = completedAttempts.reduce((sum, attempt) => {
    if (attempt.attemptedQuestions !== undefined) {
      return sum + getNumber(attempt.attemptedQuestions);
    }

    return (
      sum +
      getNumber(attempt.correctAnswers) +
      getNumber(attempt.incorrectAnswers)
    );
  }, 0);

  const accuracy = totalAttempted ? (totalCorrect / totalAttempted) * 100 : 0;

  // Improvement comparison: latest 3 vs preceding 3 tests
  const recentAttempts = sortedAttempts.slice(-3);
  const previousAttempts = sortedAttempts.slice(-6, -3);

  const getAverage = (items) =>
    items.length
      ? items.reduce((sum, attempt) => sum + getNumber(attempt.percentage), 0) /
        items.length
      : 0;

  const recentAverage = getAverage(recentAttempts);
  const previousAverage = getAverage(previousAttempts);

  const improvement =
    previousAttempts.length === 3 && recentAttempts.length === 3
      ? recentAverage - previousAverage
      : null;

  // Subject-wise performance
  const subjectMap = {};

  completedAttempts.forEach((attempt) => {
    const subject =
      attempt.test?.subject || attempt.test?.category || "General";

    if (!subjectMap[subject]) {
      subjectMap[subject] = {
        subject,
        total: 0,
        score: 0,
        passed: 0,
      };
    }

    subjectMap[subject].total += 1;
    subjectMap[subject].score += getNumber(attempt.percentage);

    if (attempt.isPassed) {
      subjectMap[subject].passed += 1;
    }
  });

  const subjects = Object.values(subjectMap)
    .map((item) => ({
      ...item,
      average: item.score / item.total,
    }))
    .sort((a, b) => b.average - a.average);

  // Summary cards
  const stats = [
    {
      title: "Tests Attempted",
      value: totalTests,
      icon: ClipboardCheck,
      color: "text-violet-700",
      bg: "bg-violet-100",
    },
    {
      title: "Average Score",
      value: `${averageScore.toFixed(1)}%`,
      icon: BarChart3,
      color: "text-blue-700",
      bg: "bg-blue-100",
    },
    {
      title: "Tests Passed",
      value: passedTests,
      icon: Trophy,
      color: "text-green-700",
      bg: "bg-green-100",
    },
    {
      title: "Highest Score",
      value: `${highestScore.toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-orange-700",
      bg: "bg-orange-100",
    },
    {
      title: "Accuracy",
      value: `${accuracy.toFixed(1)}%`,
      icon: Target,
      color: "text-pink-700",
      bg: "bg-pink-100",
    },
    {
      title: "Pass Rate",
      value: `${passRate.toFixed(1)}%`,
      icon: Activity,
      color: "text-indigo-700",
      bg: "bg-indigo-100",
    },
  ];

  return (
    <section className="space-y-7">
      {/* Heading */}
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 size={25} className="text-violet-700" />

          <h2 className="text-2xl font-extrabold text-gray-900">
            Performance Analytics
          </h2>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Track your examination performance, strengths and progress.
        </p>
      </div>

      {totalTests === 0 ? (
        <div className="rounded-2xl border border-violet-100 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50">
            <BarChart3 size={32} className="text-violet-600" />
          </div>

          <h3 className="mt-5 text-xl font-bold text-gray-900">
            No Performance Data Yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Complete your first test to unlock your performance analytics,
            subject-wise scores and improvement insights.
          </p>
        </div>
      ) : (
        <>
          {/* Main Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}
                  >
                    <Icon size={23} className={stat.color} />
                  </div>

                  <p className="mt-4 text-2xl font-extrabold text-gray-900">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Improvement */}
          <div className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
                <Activity size={22} className="text-violet-700" />
              </div>

              <div>
                <h3 className="font-bold text-gray-900">
                  Performance Improvement
                </h3>

                <p className="text-sm text-gray-500">
                  Comparing your latest three tests with the previous three.
                </p>
              </div>
            </div>

            {improvement === null ? (
              <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                Complete at least six tests to compare your latest three results
                with your previous three results.
              </p>
            ) : (
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <div>
                  <p className="text-sm text-gray-500">Recent average</p>

                  <p className="text-3xl font-extrabold text-gray-900">
                    {recentAverage.toFixed(1)}%
                  </p>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
                    improvement >= 0
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {improvement >= 0 ? (
                    <TrendingUp size={19} />
                  ) : (
                    <TrendingDown size={19} />
                  )}
                  {improvement >= 0 ? "+" : ""}
                  {improvement.toFixed(1)} percentage points
                </div>
              </div>
            )}
          </div>

          {/* Question Analysis */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900">
              Question Analysis
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Your overall answer statistics across completed tests.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-emerald-50 p-4">
                <CheckCircle2 size={23} className="text-emerald-600" />

                <p className="mt-3 text-2xl font-extrabold text-emerald-800">
                  {totalCorrect}
                </p>

                <p className="text-sm font-medium text-emerald-700">
                  Correct Answers
                </p>
              </div>

              <div className="rounded-xl bg-red-50 p-4">
                <XCircle size={23} className="text-red-600" />

                <p className="mt-3 text-2xl font-extrabold text-red-800">
                  {totalIncorrect}
                </p>

                <p className="text-sm font-medium text-red-700">
                  Incorrect Answers
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-4">
                <CircleHelp size={23} className="text-amber-600" />

                <p className="mt-3 text-2xl font-extrabold text-amber-800">
                  {totalUnanswered}
                </p>

                <p className="text-sm font-medium text-amber-700">Unanswered</p>
              </div>
            </div>
          </div>

          {/* Recent Test Performance */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900">
              Recent Test Performance
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Your latest examination scores.
            </p>

            <div className="mt-6 space-y-5">
              {sortedAttempts
                .slice(-7)
                .reverse()
                .map((attempt) => {
                  const percentage = Math.max(
                    0,
                    Math.min(100, getNumber(attempt.percentage)),
                  );

                  return (
                    <div key={attempt._id}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-semibold text-gray-700">
                          {attempt.test?.title || "Examination"}
                        </span>

                        <span className="shrink-0 text-sm font-bold text-violet-700">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-violet-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-500 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Subject-wise Performance */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <BookOpen size={23} className="text-violet-700" />

              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Subject-wise Performance
                </h3>

                <p className="text-sm text-gray-500">
                  Understand your performance in different subjects.
                </p>
              </div>
            </div>

            {subjects.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">
                Subject information is not available yet.
              </p>
            ) : (
              <div className="mt-6 space-y-5">
                {subjects.map((subject) => (
                  <div key={subject.subject}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {subject.subject}
                        </p>

                        <p className="text-xs text-gray-500">
                          {subject.total} test(s) completed
                        </p>
                      </div>

                      <span className="shrink-0 text-sm font-bold text-violet-700">
                        {subject.average.toFixed(1)}%
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-violet-100">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all duration-500"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, subject.average),
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Lowest Score */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Lowest Test Score
                </p>

                <p className="mt-2 text-2xl font-extrabold text-gray-900">
                  {lowestScore.toFixed(1)}%
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                <TrendingDown size={23} className="text-amber-700" />
              </div>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Use this as an opportunity to identify topics that need more
              practice.
            </p>
          </div>
        </>
      )}
    </section>
  );
};

export default PerformanceAnalytics;
