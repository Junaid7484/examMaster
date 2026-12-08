import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Trophy, AlertCircle } from "lucide-react";

import api from "../services/api";

import LeaderboardHero from "../components/leaderboard/LeaderboardHero";
import LeaderboardStats from "../components/leaderboard/LeaderboardStats";
import LeaderboardPodium from "../components/leaderboard/LeaderboardPodium";
import LeaderboardTable from "../components/leaderboard/LeaderboardTable";
import LeaderboardCTA from "../components/leaderboard/LeaderboardCTA";

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/attempts/leaderboard");

      const students = response.data?.data?.students;

      setLeaderboard(Array.isArray(students) ? students : []);
    } catch (err) {
      console.error("Leaderboard Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load leaderboard. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return (
    <div className="min-h-screen bg-white">
      <LeaderboardHero />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />

            <p className="mt-4 text-sm font-medium text-gray-500">
              Loading leaderboard...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50 px-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500" />

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Something went wrong
            </h2>

            <p className="mt-2 max-w-md text-sm text-gray-600">{error}</p>

            <button
              type="button"
              onClick={fetchLeaderboard}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 px-6 text-center">
            <Trophy className="h-14 w-14 text-violet-400" />

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              No Rankings Yet
            </h2>

            <p className="mt-2 max-w-md text-sm text-gray-500">
              Complete a test to appear on the leaderboard. Be the first student
              to earn a place here!
            </p>

            <button
              type="button"
              onClick={fetchLeaderboard}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Student Rankings
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Rankings are based on students' average test percentages.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchLeaderboard}
                className="inline-flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
              >
                <RefreshCw size={16} />
                Refresh Rankings
              </button>
            </div>

            {/* Leaderboard Statistics */}
            <LeaderboardStats students={leaderboard} />

            {/* Top Three Students */}
            <div className="mt-10">
              <LeaderboardPodium students={leaderboard} />
            </div>

            {/* Complete Student Rankings */}
            <div className="mt-10">
              <LeaderboardTable students={leaderboard} />
            </div>
          </>
        )}
      </section>

      <LeaderboardCTA />
    </div>
  );
};

export default Leaderboard;
