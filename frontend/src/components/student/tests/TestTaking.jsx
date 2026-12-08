import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  Send,
  AlertTriangle,
} from "lucide-react";

const TestTaking = ({ test, attempt, onSubmit, submitting = false }) => {
  const questions = useMemo(() => attempt?.questions || [], [attempt]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(
    (attempt?.duration || test?.duration || 0) * 60,
  );
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (timeLeft <= 0) {
      onSubmit?.(answers);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onSubmit, answers]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  const selectAnswer = (optionIndex) => {
    if (!currentQuestion) return;

    setAnswers((previous) => ({
      ...previous,
      [currentQuestion._id]: optionIndex,
    }));
  };

  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;

  const handleSubmit = () => {
    onSubmit?.(answers);
  };

  if (!questions.length) {
    return (
      <div className="p-10 text-center text-gray-500">
        No questions are available for this test.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              Examination in progress
            </p>
            <h1 className="mt-1 text-lg font-extrabold text-gray-900 sm:text-xl">
              {test?.title}
            </h1>
          </div>

          <div
            className={`flex items-center gap-3 rounded-xl px-4 py-3 ${
              timeLeft <= 60
                ? "bg-red-50 text-red-600"
                : "bg-violet-50 text-violet-700"
            }`}
          >
            <Clock size={21} />
            <div>
              <p className="text-xs font-medium">Time Remaining</p>
              <p className="font-mono text-xl font-extrabold">
                {formatTime(timeLeft)}
              </p>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5">
          <div className="mb-3 flex justify-between text-sm">
            <span className="font-semibold text-gray-700">
              Examination Progress
            </span>
            <span className="font-bold text-violet-700">
              {answeredCount}/{questions.length} answered
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-violet-600 transition-all"
              style={{
                width: `${(answeredCount / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Question area */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <span className="rounded-lg bg-violet-100 px-3 py-2 text-sm font-bold text-violet-700">
                  Question {currentIndex + 1} of {questions.length}
                </span>

                <span className="text-sm font-semibold text-gray-500">
                  {currentQuestion.marks || 1} Marks
                </span>
              </div>

              <h2 className="text-lg font-bold leading-8 text-gray-900 sm:text-xl">
                {currentQuestion.questionText}
              </h2>

              <div className="mt-7 space-y-3">
                {currentQuestion.options?.map((option, index) => {
                  const selected = answers[currentQuestion._id] === index;

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectAnswer(index)}
                      className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-violet-500 bg-violet-50 ring-2 ring-violet-100"
                          : "border-gray-200 bg-white hover:border-violet-300 hover:bg-violet-50/40"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          selected
                            ? "bg-violet-700 text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {String.fromCharCode(65 + index)}
                      </span>

                      <span
                        className={`text-sm font-medium ${
                          selected ? "text-violet-900" : "text-gray-700"
                        }`}
                      >
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-6">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((previous) => previous - 1)}
                  className="flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((previous) => previous + 1)}
                    className="flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-800"
                  >
                    Next Question
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(true)}
                    className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-700"
                  >
                    <Send size={17} />
                    Submit Test
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question palette */}
          <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-gray-900">Question Palette</h3>

            <div className="mt-4 grid grid-cols-5 gap-3">
              {questions.map((question, index) => {
                const answered = answers[question._id] !== undefined;
                const active = currentIndex === index;

                return (
                  <button
                    key={question._id}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    className={`h-10 rounded-lg text-sm font-bold transition ${
                      active
                        ? "bg-violet-700 text-white ring-2 ring-violet-200"
                        : answered
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600 hover:bg-violet-50"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-3 border-t border-gray-100 pt-5 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-green-100" />
                Answered
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-gray-100" />
                Not Answered
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-violet-700" />
                Current Question
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-violet-50 p-4">
              <p className="text-sm font-semibold text-violet-900">
                {answeredCount} Answered
              </p>
              <p className="mt-1 text-xs text-violet-700">
                {unansweredCount} Unanswered
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
            >
              <Flag size={17} />
              Finish Test
            </button>
          </aside>
        </div>
      </div>

      {/* Submit confirmation */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <AlertTriangle size={27} />
            </div>

            <h2 className="mt-4 text-center text-xl font-extrabold text-gray-900">
              Submit Your Test?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-gray-500">
              You have answered {answeredCount} out of {questions.length}{" "}
              questions.
              {unansweredCount > 0
                ? ` ${unansweredCount} questions are still unanswered.`
                : " All questions have been answered."}{" "}
              You cannot change your answers after submission.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Continue Test
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestTaking;
