import { useEffect, useMemo, useState } from "react";
import { BookOpen, Trophy, Target, ChartNoAxesCombined } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";

const DashboardStats = ({ attempts = [] }) => {
  const { student } = useAuth();

  const [rank, setRank] = useState(null);
  const [rankLoading, setRankLoading] = useState(true);

  // Fetch the logged-in student's current leaderboard position.
  useEffect(() => {
    let cancelled = false;

    const fetchRank = async () => {
      if (!student?._id) {
        setRank(null);
        setRankLoading(false);
        return;
      }

      try {
        setRankLoading(true);

        const response = await api.get("/attempts/leaderboard");
        const data = response.data?.data || response.data;

        const students = Array.isArray(data?.students) ? data.students : [];

        const currentStudent = students.find(
          (item) => String(item.id) === String(student._id),
        );

        if (!cancelled) {
          setRank(currentStudent?.rank ?? null);
        }
      } catch {
        if (!cancelled) {
          setRank(null);
        }
      } finally {
        if (!cancelled) {
          setRankLoading(false);
        }
      }
    };

    fetchRank();

    return () => {
      cancelled = true;
    };
  }, [student?._id]);

  const performance = useMemo(() => {
    const completedAttempts = attempts.filter(
      (attempt) =>
        (attempt.status === "submitted" || attempt.status === "expired") &&
        attempt.percentage !== null &&
        attempt.percentage !== undefined &&
        Number.isFinite(Number(attempt.percentage)),
    );

    const totalAttempts = completedAttempts.length;

    const scores = completedAttempts.map((attempt) =>
      Number(attempt.percentage),
    );

    const averageScore = totalAttempts
      ? scores.reduce((total, score) => total + score, 0) / totalAttempts
      : 0;

    const chronologicalAttempts = [...completedAttempts].sort((a, b) => {
      const dateA = new Date(
        a.submittedAt || a.updatedAt || a.createdAt || 0,
      ).getTime();

      const dateB = new Date(
        b.submittedAt || b.updatedAt || b.createdAt || 0,
      ).getTime();

      return dateA - dateB;
    });

    let scoreChange = null;

    if (chronologicalAttempts.length >= 2) {
      const firstScore = Number(chronologicalAttempts[0].percentage);

      const latestScore = Number(
        chronologicalAttempts[chronologicalAttempts.length - 1].percentage,
      );

      scoreChange = latestScore - firstScore;
    }

    return {
      totalAttempts,
      averageScore,
      scoreChange,
    };
  }, [attempts]);

  const stats = [
    {
      label: "Tests Completed",
      value: performance.totalAttempts,
      description: "Your completed test attempts",
      icon: BookOpen,
      color: "bg-violet-100 text-violet-700",
    },
    {
      label: "Average Score",
      value: `${Math.round(performance.averageScore)}%`,
      description: "Your overall average performance",
      icon: Target,
      color: "bg-blue-100 text-blue-700",
    },
    {
      label: "Leaderboard Rank",
      value: rankLoading ? "..." : rank ? `#${rank}` : "—",
      description: rank
        ? "Your current leaderboard position"
        : "Complete tests to appear on the leaderboard",
      icon: Trophy,
      color: "bg-amber-100 text-amber-700",
    },
    {
      label: "Score Change",
      value:
        performance.scoreChange === null
          ? "—"
          : `${performance.scoreChange > 0 ? "+" : ""}${Math.round(
              performance.scoreChange,
            )}%`,
      description:
        performance.scoreChange === null
          ? "Complete another test to compare scores"
          : "Latest score compared with your first score",
      icon: ChartNoAxesCombined,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold text-gray-900">Your Overview</h2>

        <p className="mt-1 text-sm text-gray-500">
          A quick look at your learning activity and performance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </p>

                  <h3 className="mt-3 break-words text-3xl font-extrabold text-gray-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`shrink-0 rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DashboardStats;
