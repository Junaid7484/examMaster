import { Link } from "react-router-dom";
import {
  Trophy,
  Target,
  CheckCircle2,
  XCircle,
  FileQuestion,
  RotateCcw,
  LayoutDashboard,
} from "lucide-react";

const ChallengeResult = ({ result, challenge }) => {
  if (!result) return null;

  const percentage = Number(result.percentage || 0);
  const isPassed = percentage >= 50;

  const stats = [
    {
      label: "Total Questions",
      value: result.totalQuestions || 0,
      icon: FileQuestion,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Correct Answers",
      value: result.correctAnswers || 0,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Incorrect Answers",
      value: result.incorrectAnswers || 0,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      label: "Unanswered",
      value: result.unansweredQuestions || 0,
      icon: Target,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <section className="space-y-6">
      {/* Main result */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 to-indigo-700 p-7 text-center text-white shadow-xl shadow-violet-200 sm:p-10">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <div className="relative z-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/15">
            <Trophy size={38} className="text-amber-300" />
          </div>

          <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
            Challenge Completed!
          </h1>

          <p className="mt-2 text-sm text-violet-100">
            {challenge?.title || "Daily Challenge"}
          </p>

          <div className="mx-auto mt-7 flex h-36 w-36 flex-col items-center justify-center rounded-full border-8 border-white/20 bg-white/10">
            <span className="text-4xl font-extrabold">
              {percentage.toFixed(1)}%
            </span>
            <span className="mt-1 text-xs text-violet-100">Your Score</span>
          </div>

          <div className="mt-6">
            <span
              className={`inline-flex rounded-full px-5 py-2 text-sm font-bold ${
                isPassed
                  ? "bg-emerald-400/20 text-emerald-100"
                  : "bg-amber-400/20 text-amber-100"
              }`}
            >
              {isPassed ? "Great Performance!" : "Keep Practicing!"}
            </span>
          </div>

          <p className="mt-4 text-sm text-violet-100">
            You scored {result.obtainedMarks || 0} out of{" "}
            {result.totalMarks || 0} marks.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={21} />
              </div>

              <p className="mt-4 text-2xl font-bold text-gray-900">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/student/dashboard"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <LayoutDashboard size={18} />
          Student Dashboard
        </Link>

        <Link
          to="/student/daily-challenge"
          className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-5 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
        >
          <RotateCcw size={18} />
          View Daily Challenge
        </Link>
      </div>
    </section>
  );
};

export default ChallengeResult;
