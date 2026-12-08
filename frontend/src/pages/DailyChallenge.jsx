import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";

import ChallengeHero from "../components/student/challenges/ChallengeHero";
import ChallengeInstructions from "../components/student/challenges/ChallengeInstructions";
import ChallengeTaking from "../components/student/challenges/ChallengeTaking";
import ChallengeResult from "../components/student/challenges/ChallengeResult";

const DailyChallenge = () => {
  const [challenge, setChallenge] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch today's challenge
  const fetchChallenge = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setChallenge(null);
      setResult(null);

      const response = await api.get("/daily-challenges/today");
      const data = response.data?.data || response.data;

      const todayChallenge = data.challenge || null;

      setChallenge(todayChallenge);

      if (data.alreadyAttempted && data.previousResult) {
        setResult(data.previousResult);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load today's challenge. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChallenge();
  }, [fetchChallenge]);

  // Submit challenge answers
  const handleSubmit = useCallback(
    async (answersObject) => {
      if (!challenge?._id || submitting || result) return;

      try {
        setSubmitting(true);
        setError("");

        const answers = Object.entries(answersObject).map(
          ([questionId, selectedOption]) => ({
            questionId,
            selectedOption,
          }),
        );

        const response = await api.post(
          `/daily-challenges/${challenge._id}/submit`,
          { answers },
        );

        const data = response.data?.data || response.data;

        if (!data.result) {
          throw new Error("The server did not return your challenge result.");
        }

        setResult(data.result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to submit your challenge. Please try again.",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [challenge, submitting, result],
  );

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-violet-600"
          />

          <p className="mt-3 text-sm font-medium text-gray-500">
            Loading Daily Challenge...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-7">
      <ChallengeHero challenge={challenge} />

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={fetchChallenge}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* No Challenge */}
      {!challenge ? (
        <div className="rounded-2xl border border-violet-100 bg-white px-6 py-12 text-center shadow-sm">
          <CalendarDays size={42} className="mx-auto text-violet-500" />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            No Challenge Available Today
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            There isn't an active Daily Challenge right now. Please check again
            later.
          </p>

          <button
            type="button"
            onClick={fetchChallenge}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <RefreshCw size={16} />
            Check Again
          </button>
        </div>
      ) : result ? (
        /* Completed Challenge Result */
        <ChallengeResult result={result} challenge={challenge} />
      ) : challenge.alreadyAttempted ? (
        /* Already Attempted */
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <h2 className="text-xl font-bold text-emerald-800">
            You have already completed today's challenge!
          </h2>

          <p className="mt-2 text-sm text-emerald-700">
            Your previous attempt is recorded. Come back tomorrow for a new
            challenge.
          </p>
        </div>
      ) : (
        /* Challenge Instructions and Questions */
        <>
          <ChallengeInstructions challenge={challenge} />

          <ChallengeTaking
            challenge={challenge}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </>
      )}
    </div>
  );
};

export default DailyChallenge;
