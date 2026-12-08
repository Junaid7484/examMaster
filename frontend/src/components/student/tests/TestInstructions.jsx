import {
  Clock,
  FileQuestion,
  Award,
  AlertCircle,
  ShieldCheck,
  ArrowLeft,
  Play,
  CreditCard,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const TestInstructions = ({
  test,
  onStart,
  loading = false,
  paymentRequired = false,
  onBuy,
  paymentLoading = false,
}) => {
  const navigate = useNavigate();

  if (!test) return null;

  const instructions = [
    "Read each question carefully before selecting an answer.",
    "You can move between questions using Previous and Next.",
    "Your answers will be submitted when you finish the test.",
    "The test timer starts as soon as you begin.",
    "Do not refresh or close the browser during the examination.",
    "Unanswered questions will receive zero marks.",
  ];

  const details = [
    {
      icon: Clock,
      label: "Duration",
      value: `${test.duration} minutes`,
    },
    {
      icon: FileQuestion,
      label: "Questions",
      value: test.questions?.length || 0,
    },
    {
      icon: Award,
      label: "Total Marks",
      value: test.totalMarks || 0,
    },
    {
      icon: ShieldCheck,
      label: "Passing Score",
      value: `${test.passingPercentage || 40}%`,
    },
  ];

  const isBusy = loading || paymentLoading;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate("/tests")}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-violet-700"
        >
          <ArrowLeft size={18} />
          Back to Tests
        </button>

        <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
          {/* Test Header */}
          <div className="bg-gradient-to-r from-violet-700 to-purple-600 px-6 py-9 text-white sm:px-9">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
              Test Instructions
            </span>

            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
              {test.title}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-violet-100">
              {test.description ||
                "Read the instructions carefully before beginning your examination."}
            </p>

            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-white/15 px-3 py-1">
                {test.category}
              </span>

              <span className="rounded-full bg-white/15 px-3 py-1">
                {test.difficulty}
              </span>

              <span className="rounded-full bg-white/15 px-3 py-1">
                {test.accessType === "paid" ? "Paid Test" : "Free Test"}
              </span>
            </div>
          </div>

          {/* Test Details */}
          <div className="grid grid-cols-2 gap-4 border-b border-gray-100 p-6 sm:grid-cols-4 sm:px-9">
            {details.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl bg-violet-50/70 p-4"
                >
                  <Icon size={21} className="text-violet-700" />

                  <p className="mt-3 text-xs text-gray-500">{item.label}</p>

                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Instructions */}
          <div className="space-y-7 p-6 sm:p-9">
            <section>
              <h2 className="text-lg font-bold text-gray-900">
                General Instructions
              </h2>

              <div className="mt-4 space-y-4">
                {instructions.map((instruction, index) => (
                  <div key={index} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                      {index + 1}
                    </span>

                    <p className="text-sm leading-6 text-gray-600">
                      {instruction}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Important Notice */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={21}
                  className="mt-0.5 shrink-0 text-amber-600"
                />

                <div>
                  <h3 className="font-bold text-amber-900">Important Notice</h3>

                  <p className="mt-1 text-sm leading-6 text-amber-800">
                    Once you start the test, the countdown begins. Make sure you
                    are ready before proceeding.
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Required */}
            {paymentRequired ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
                  <h3 className="font-bold text-violet-900">
                    Payment Required
                  </h3>

                  <p className="mt-1 text-sm text-violet-700">
                    Purchase this test to unlock your examination.
                  </p>

                  <p className="mt-3 text-2xl font-extrabold text-gray-900">
                    ₹{Number(test.price || 0).toLocaleString("en-IN")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onBuy}
                  disabled={isBusy || !onBuy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paymentLoading ? (
                    "Processing Payment..."
                  ) : (
                    <>
                      <CreditCard size={19} />
                      Buy Test & Continue
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Start Examination */
              <button
                type="button"
                onClick={onStart}
                disabled={isBusy || !onStart}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  "Starting Test..."
                ) : (
                  <>
                    <Play size={19} />
                    Start Examination
                  </>
                )}
              </button>
            )}

            <p className="text-center text-xs text-gray-400">
              Please ensure you have a stable internet connection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestInstructions;
