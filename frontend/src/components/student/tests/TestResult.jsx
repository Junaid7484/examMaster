import { Link } from "react-router-dom";

import PDFScorecard from "./PDFScorecard";
import TestCertificate from "./TestCertificate";

import {
  Trophy,
  CheckCircle2,
  XCircle,
  CircleHelp,
  Clock,
  Target,
  Award,
  ArrowLeft,
  RotateCcw,
} from "lucide-react";

const TestResult = ({ result, test }) => {
  if (!result) return null;

  const {
    totalQuestions = 0,
    attemptedQuestions = 0,
    correctAnswers = 0,
    incorrectAnswers = 0,
    unansweredQuestions = 0,
    totalMarks = 0,
    obtainedMarks = 0,
    percentage = 0,
    isPassed = false,
    timeTaken = 0,
  } = result;

  const safePercentage = Math.max(0, Math.min(100, Number(percentage) || 0));

  const currentTest = test || result?.test;

  const formatTime = (seconds) => {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;

    return `${minutes}m ${remainingSeconds}s`;
  };

  const stats = [
    {
      label: "Correct Answers",
      value: correctAnswers,
      icon: CheckCircle2,
      color: "text-green-600",
      background: "bg-green-50",
    },
    {
      label: "Incorrect Answers",
      value: incorrectAnswers,
      icon: XCircle,
      color: "text-red-600",
      background: "bg-red-50",
    },
    {
      label: "Unanswered",
      value: unansweredQuestions,
      icon: CircleHelp,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Attempted",
      value: attemptedQuestions,
      icon: Target,
      color: "text-violet-600",
      background: "bg-violet-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Result Header */}
        <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
          <div
            className={`px-6 py-10 text-center text-white sm:px-10 ${
              isPassed
                ? "bg-gradient-to-r from-violet-700 to-purple-600"
                : "bg-gradient-to-r from-gray-700 to-gray-900"
            }`}
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/15">
              {isPassed ? <Trophy size={38} /> : <Award size={38} />}
            </div>

            <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">
              {isPassed ? "Congratulations!" : "Test Completed"}
            </h1>

            <p className="mt-3 text-sm text-white/80">
              {isPassed
                ? "You have successfully passed this examination."
                : "Keep practicing and work towards your next goal."}
            </p>

            <p className="mt-6 text-sm font-semibold text-white/80">
              {currentTest?.title || "Examination Result"}
            </p>
          </div>

          {/* Score */}
          <div className="grid gap-8 p-6 sm:grid-cols-2 sm:p-10">
            <div className="flex flex-col items-center justify-center">
              <div
                className="relative flex h-48 w-48 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#7c3aed ${
                    safePercentage * 3.6
                  }deg, #ede9fe 0deg)`,
                }}
              >
                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-4xl font-extrabold text-violet-700">
                    {safePercentage.toFixed(1)}%
                  </span>

                  <span className="mt-1 text-xs font-medium text-gray-400">
                    Your Score
                  </span>
                </div>
              </div>

              <div
                className={`mt-5 rounded-full px-5 py-2 text-sm font-bold ${
                  isPassed
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {isPassed ? "PASSED" : "NOT PASSED"}
              </div>
            </div>

            <div className="flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-violet-50 p-5">
                <p className="text-sm font-semibold text-violet-600">
                  Marks Obtained
                </p>

                <p className="mt-2 text-4xl font-extrabold text-violet-900">
                  {obtainedMarks}
                  <span className="text-xl text-violet-400">
                    {" "}
                    / {totalMarks}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-100 p-4">
                  <Clock size={20} className="text-violet-600" />

                  <p className="mt-2 text-xs text-gray-400">Time Taken</p>

                  <p className="mt-1 font-bold text-gray-900">
                    {formatTime(timeTaken)}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <Target size={20} className="text-violet-600" />

                  <p className="mt-2 text-xs text-gray-400">Total Questions</p>

                  <p className="mt-1 font-bold text-gray-900">
                    {totalQuestions}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="mt-7">
          <h2 className="text-xl font-extrabold text-gray-900">
            Performance Summary
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.background}`}
                  >
                    <Icon size={22} className={stat.color} />
                  </div>

                  <p className="mt-4 text-2xl font-extrabold text-gray-900">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* PDF Scorecard and Certificate */}
        <div className="mt-8 flex flex-col items-center gap-5">
          <PDFScorecard result={result} test={currentTest} />

          <TestCertificate result={result} test={currentTest} />
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/tests"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-4 text-sm font-bold text-white transition hover:bg-violet-800"
          >
            <ArrowLeft size={18} />
            Explore More Tests
          </Link>

          <Link
            to="/student/dashboard"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-6 py-4 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
          >
            <RotateCcw size={18} />
            Back to Dashboard
          </Link>
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          Keep learning, keep practicing, and keep improving with ExamMaster.
        </p>
      </div>
    </div>
  );
};

export default TestResult;
