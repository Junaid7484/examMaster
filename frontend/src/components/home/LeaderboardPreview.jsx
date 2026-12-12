import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Medal, ArrowRight, Crown, RefreshCw } from "lucide-react";

import api from "../../services/api";

const LeaderboardPreview = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await api.get("/attempts/leaderboard");
      const leaderboardData = response.data?.data?.students;

      setStudents(
        Array.isArray(leaderboardData) ? leaderboardData.slice(0, 4) : [],
      );
    } catch (err) {
      console.error("Homepage Leaderboard Error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const getRankStyle = (rank) => {
    if (Number(rank) === 1) return "bg-amber-100 text-amber-700";
    if (Number(rank) === 2) return "bg-slate-200 text-slate-700";
    if (Number(rank) === 3) return "bg-orange-100 text-orange-700";

    return "bg-violet-50 text-violet-700";
  };

  const getRankIcon = (rank) => {
    if (Number(rank) === 1) return Crown;
    if ([2, 3].includes(Number(rank))) return Medal;

    return null;
  };

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-10">
        {/* Left Content */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold tracking-wider text-violet-700">
            <Trophy size={16} />
            STUDENT ACHIEVEMENTS
          </div>

          <h2 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Compete With Others.
            <br />
            <span className="text-violet-700">Become The Best.</span>
          </h2>

          <p className="mt-5 max-w-lg text-base leading-8 text-slate-500">
            Challenge yourself, improve your scores and see where you stand
            among other learners. Every test brings you one step closer to
            excellence.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:bg-violet-800"
            >
              View Leaderboard
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/register"
              className="rounded-xl border border-violet-200 bg-white px-6 py-4 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
            >
              Join the Competition
            </Link>
          </div>
        </div>

        {/* Live Leaderboard Card */}
        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-violet-200/40 blur-2xl" />

          <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-2xl shadow-violet-100">
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-violet-700 to-purple-700 px-6 py-6 text-white sm:px-8">
              <div>
                <p className="text-xs font-semibold tracking-widest text-violet-200">
                  EXAMMASTER RANKINGS
                </p>

                <h3 className="mt-2 text-2xl font-extrabold">Top Performers</h3>

                <p className="mt-1 text-xs text-violet-200">
                  Live student rankings
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <Trophy size={30} className="text-amber-300" />
              </div>
            </div>

            {/* Student Rankings */}
            <div className="space-y-3 p-5 sm:p-7">
              {loading ? (
                <div className="py-12 text-center">
                  <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />

                  <p className="mt-4 text-sm text-slate-500">
                    Loading live rankings...
                  </p>
                </div>
              ) : error ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-red-600">
                    Unable to load leaderboard.
                  </p>

                  <button
                    type="button"
                    onClick={fetchLeaderboard}
                    disabled={loading}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
                  >
                    <RefreshCw size={15} />
                    Try Again
                  </button>
                </div>
              ) : students.length === 0 ? (
                <div className="py-10 text-center">
                  <Trophy size={35} className="mx-auto text-violet-400" />

                  <p className="mt-3 font-semibold text-slate-700">
                    No rankings yet
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Complete a test to appear on the leaderboard.
                  </p>
                </div>
              ) : (
                students.map((student, index) => {
                  const RankIcon = getRankIcon(student.rank);

                  return (
                    <div
                      key={
                        student.id || student._id || `${student.rank}-${index}`
                      }
                      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 transition hover:border-violet-200 hover:bg-violet-50/60 sm:gap-4 sm:p-4"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${getRankStyle(student.rank)}`}
                      >
                        {RankIcon ? (
                          <RankIcon size={21} />
                        ) : (
                          `#${student.rank ?? index + 1}`
                        )}
                      </div>

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-200 text-sm font-extrabold text-violet-800">
                        {student.name?.charAt(0)?.toUpperCase() || "S"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {student.name || "Student"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Rank #{student.rank ?? index + 1}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-extrabold text-violet-700">
                          {Number(student.score || 0).toFixed(0)}%
                        </p>

                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                          Average Score
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-violet-100 bg-violet-50/70 px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Medal size={19} className="text-amber-500" />
                  Keep learning. Keep winning.
                </div>

                <Link
                  to="/leaderboard"
                  className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 hover:text-violet-900"
                >
                  Full Rankings
                  <ArrowRight size={15} />
                </Link>
              </div>

              <p className="mt-3 text-[11px] leading-5 text-slate-400">
                Rankings are calculated from actual student test results.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeaderboardPreview;
