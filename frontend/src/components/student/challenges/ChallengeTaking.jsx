import { useEffect, useState } from "react";
import {
  Clock3,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertCircle,
} from "lucide-react";

const ChallengeTaking = ({ challenge, onSubmit, submitting = false }) => {
  const questions = challenge?.questions || [];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState((challenge?.duration || 10) * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onSubmit(answers);
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, answers, onSubmit]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  const selectAnswer = (optionIndex) => {
    const questionId = questions[currentQuestion]?._id;

    if (!questionId) return;

    setAnswers((previous) => ({
      ...previous,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmit = () => {
    if (submitting || questions.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to submit your Daily Challenge?",
    );

    if (confirmed) {
      onSubmit(answers);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        <AlertCircle className="mb-2" size={22} />
        No questions are available for this challenge.
      </div>
    );
  }

  const question = questions[currentQuestion];
  const selectedAnswer = answers[question._id];

  const answeredCount = Object.keys(answers).length;

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm text-gray-500">Daily Challenge</p>
          <h2 className="mt-1 text-lg font-bold text-gray-900">
            {challenge.title}
          </h2>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-3 font-bold ${
            timeLeft <= 60
              ? "bg-red-50 text-red-600"
              : "bg-violet-50 text-violet-700"
          }`}
        >
          <Clock3 size={19} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="font-semibold text-gray-700">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span className="text-violet-600">
            {answeredCount}/{questions.length} answered
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-violet-600 transition-all"
            style={{
              width: `${((currentQuestion + 1) / questions.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            Question {currentQuestion + 1}
          </span>

          <h3 className="mt-5 text-lg font-semibold leading-8 text-gray-900">
            {question.questionText}
          </h3>
        </div>

        <div className="space-y-3">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;

            return (
              <button
                key={index}
                type="button"
                disabled={submitting}
                onClick={() => selectAnswer(index)}
                className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-violet-500 bg-violet-50 text-violet-800"
                    : "border-gray-200 bg-white text-gray-700 hover:border-violet-300 hover:bg-violet-50/50"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                    isSelected
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>

                <span className="text-sm font-medium">{option}</span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentQuestion === 0 || submitting}
            onClick={() => setCurrentQuestion((previous) => previous - 1)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          {currentQuestion < questions.length - 1 ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => setCurrentQuestion((previous) => previous + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
            >
              Next Question
              <ChevronRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={17} />
              {submitting ? "Submitting..." : "Submit Challenge"}
            </button>
          )}
        </div>
      </div>

      {/* Question navigator */}
      <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-bold text-gray-900">
          Question Navigator
        </h3>

        <div className="flex flex-wrap gap-2">
          {questions.map((item, index) => {
            const isAnswered = answers[item._id] !== undefined;
            const isCurrent = currentQuestion === index;

            return (
              <button
                key={item._id}
                type="button"
                disabled={submitting}
                onClick={() => setCurrentQuestion(index)}
                className={`h-10 w-10 rounded-lg text-sm font-semibold transition ${
                  isCurrent
                    ? "bg-violet-600 text-white"
                    : isAnswered
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-gray-500">
          Purple: current question · Green: answered · Gray: unanswered
        </p>
      </div>
    </section>
  );
};

export default ChallengeTaking;
