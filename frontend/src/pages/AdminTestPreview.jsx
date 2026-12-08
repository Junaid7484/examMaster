import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Award,
  Wallet,
  Shuffle,
  Lightbulb,
  FileText,
  Target,
  Lock,
  RefreshCw,
  XCircle,
} from "lucide-react";

import api from "../services/api";

const getNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const AdminTestPreview = () => {
  const { testId } = useParams();

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTest = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/tests/admin/${testId}`);

      const data = response.data?.data || response.data;
      const testData = data?.test || data;

      if (!testData?._id) {
        throw new Error("Test could not be found.");
      }

      setTest(testData);
    } catch (err) {
      setTest(null);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load test preview.",
      );
    } finally {
      setLoading(false);
    }
  }, [testId]);

  useEffect(() => {
    fetchTest();
  }, [fetchTest]);

  const questions = Array.isArray(test?.questions) ? test.questions : [];

  const totalMarks = questions.reduce(
    (total, question) => total + getNumber(question?.marks),
    0,
  );

  const totalNegativeMarks = questions.reduce(
    (total, question) => total + getNumber(question?.negativeMarks),
    0,
  );

  const statusStyles = {
    published: "bg-green-100 text-green-700",
    draft: "bg-amber-100 text-amber-700",
    archived: "bg-gray-100 text-gray-600",
  };

  const overviewCards = [
    {
      label: "Questions",
      value: questions.length,
      icon: BookOpen,
    },
    {
      label: "Duration",
      value: `${getNumber(test?.duration)} min`,
      icon: Clock,
    },
    {
      label: "Total Marks",
      value: totalMarks,
      icon: Award,
    },
    {
      label: "Passing Score",
      value: `${getNumber(test?.passingPercentage)}%`,
      icon: Target,
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-violet-600">
        <LoaderCircle size={25} className="animate-spin" />
        <span className="font-medium">Loading test preview...</span>
      </div>
    );
  }

  if (error || !test) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle size={42} className="mx-auto text-red-500" />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Preview unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {error || "Test could not be found."}
          </p>

          <button
            type="button"
            onClick={fetchTest}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <Link
            to="/admin/tests"
            className="mt-4 block text-sm font-semibold text-violet-600 hover:text-violet-800"
          >
            Back to Manage Tests
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/admin/tests"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-800"
            >
              <ArrowLeft size={17} />
              Back to Manage Tests
            </Link>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Test Preview
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Review test information, settings, questions and correct answers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchTest}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link
              to={`/admin/tests/edit/${test._id}`}
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              Edit Test
            </Link>
          </div>
        </div>

        {/* Test Overview */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 to-indigo-700 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                statusStyles[test.status] || "bg-white/20 text-white"
              }`}
            >
              {test.status || "Unknown"}
            </span>

            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {test.accessType === "paid"
                ? `Paid Test • ₹${getNumber(test.price)}`
                : "Free Test"}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-violet-100">
            <span>{test.category || "Uncategorized"}</span>

            {test.subject && <span>• {test.subject}</span>}

            {test.difficulty && <span>• {test.difficulty}</span>}
          </div>

          <h2 className="mt-3 break-words text-2xl font-bold sm:text-3xl">
            {test.title || "Untitled Test"}
          </h2>

          <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-6 text-violet-100">
            {test.description || "No description provided."}
          </p>

          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {overviewCards.map((card) => {
              const Icon = card.icon;

              return (
                <div key={card.label} className="rounded-xl bg-white/10 p-4">
                  <Icon size={19} />

                  <p className="mt-2 text-xl font-bold">{card.value}</p>

                  <p className="text-xs text-violet-100">{card.label}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Examination Settings */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Examination Settings
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <div className="rounded-lg bg-violet-100 p-2 text-violet-700">
                <Shuffle size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Question Shuffling
                </p>

                <p className="text-xs text-gray-500">
                  {test.shuffleQuestions ? "Enabled" : "Disabled"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                <Lightbulb size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Result Explanations
                </p>

                <p className="text-xs text-gray-500">
                  {test.showExplanations ? "Enabled" : "Disabled"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <div className="rounded-lg bg-green-100 p-2 text-green-700">
                <CheckCircle2 size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Total Negative Marks
                </p>

                <p className="text-xs text-gray-500">{totalNegativeMarks}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
                <Wallet size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Test Access
                </p>

                <p className="text-xs text-gray-500">
                  {test.accessType === "paid"
                    ? `Paid access • ₹${getNumber(test.price)}`
                    : "Free access"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Questions and Answers
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review every question, its options and its correct answer.
              </p>
            </div>

            <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700">
              {questions.length} Questions
            </span>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
              <FileText size={42} className="mx-auto text-gray-300" />

              <h3 className="mt-4 font-semibold text-gray-800">
                No questions available
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                This test does not contain any questions yet.
              </p>

              <Link
                to={`/admin/tests/edit/${test._id}`}
                className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Add Questions
              </Link>
            </div>
          ) : (
            questions.map((question, index) => {
              const options = Array.isArray(question?.options)
                ? question.options
                : [];

              const answerValue = question?.correctAnswer;

              const correctAnswer =
                answerValue !== null &&
                answerValue !== undefined &&
                answerValue !== ""
                  ? Number(answerValue)
                  : -1;

              const hasCorrectAnswer =
                Number.isInteger(correctAnswer) &&
                correctAnswer >= 0 &&
                correctAnswer < options.length;

              return (
                <article
                  key={question?._id || index}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-lg bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700">
                      Question {index + 1}
                    </span>

                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-500">
                      <span>{getNumber(question?.marks)} marks</span>

                      {getNumber(question?.negativeMarks) > 0 && (
                        <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs text-red-600">
                          -{getNumber(question.negativeMarks)} negative
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-5 whitespace-pre-line break-words text-base font-semibold leading-7 text-gray-900">
                    {question?.questionText || "Question text unavailable"}
                  </h3>

                  {options.length > 0 ? (
                    <div className="mt-5 space-y-3">
                      {options.map((option, optionIndex) => {
                        const isCorrect =
                          hasCorrectAnswer && correctAnswer === optionIndex;

                        return (
                          <div
                            key={optionIndex}
                            className={`flex items-center gap-3 rounded-xl border p-4 ${
                              isCorrect
                                ? "border-green-200 bg-green-50"
                                : "border-gray-100 bg-gray-50"
                            }`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                isCorrect
                                  ? "bg-green-600 text-white"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              {String.fromCharCode(65 + optionIndex)}
                            </span>

                            <span
                              className={`min-w-0 flex-1 break-words text-sm ${
                                isCorrect
                                  ? "font-semibold text-green-800"
                                  : "text-gray-700"
                              }`}
                            >
                              {option || "Empty option"}
                            </span>

                            {isCorrect && (
                              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-green-700">
                                <CheckCircle2 size={18} />
                                Correct
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      No answer options are available for this question.
                    </div>
                  )}

                  {/* Correct Answer Status */}
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-sm font-semibold ${
                      hasCorrectAnswer
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {hasCorrectAnswer ? (
                      <>
                        <CheckCircle2 size={17} />
                        Correct answer: Option{" "}
                        {String.fromCharCode(65 + correctAnswer)}
                      </>
                    ) : (
                      <>
                        <XCircle size={17} />
                        Correct answer not selected
                      </>
                    )}
                  </div>

                  {/* Explanation */}
                  <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-700">
                      <Lightbulb size={15} />
                      Explanation
                    </p>

                    <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-blue-900">
                      {question?.explanation || "No explanation provided."}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-5">
          <Link
            to="/admin/tests"
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-800"
          >
            <ArrowLeft size={17} />
            Back to Manage Tests
          </Link>

          <Link
            to={`/admin/tests/edit/${test._id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <Lock size={16} />
            Edit Test Settings
          </Link>
        </div>
      </div>
    </main>
  );
};

export default AdminTestPreview;
