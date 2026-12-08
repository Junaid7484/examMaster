import { Award, Trophy, Users, ClipboardList, TrendingUp } from "lucide-react";

const LeaderboardStats = ({ students = [] }) => {
  const sortedStudents = [...students].sort(
    (a, b) => Number(a.rank) - Number(b.rank),
  );

  const topScore = students.length
    ? Math.max(...students.map((student) => Number(student.score) || 0))
    : 0;

  const totalAttempts = students.reduce(
    (total, student) => total + (Number(student.totalAttempts) || 0),
    0,
  );

  const overallAverage = students.length
    ? students.reduce(
        (total, student) => total + (Number(student.score) || 0),
        0,
      ) / students.length
    : 0;

  const stats = [
    {
      label: "Participating Students",
      value: students.length,
      description: "Students with completed tests",
      icon: Users,
    },
    {
      label: "Highest Average Score",
      value: `${topScore.toFixed(2)}%`,
      description: "Best student average",
      icon: Trophy,
    },
    {
      label: "Completed Attempts",
      value: totalAttempts.toLocaleString("en-IN"),
      description: "Total submitted test attempts",
      icon: ClipboardList,
    },
    {
      label: "Overall Average",
      value: `${overallAverage.toFixed(2)}%`,
      description: "Average of student averages",
      icon: TrendingUp,
    },
  ];

  return (
    <section className="px-4 py-12">
      <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Icon size={24} />
              </div>

              <p className="text-sm font-medium text-gray-500">{stat.label}</p>

              <h3 className="mt-2 break-words text-2xl font-bold text-gray-900">
                {stat.value}
              </h3>

              <p className="mt-2 text-xs text-gray-400">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {sortedStudents.length > 0 && (
        <div className="mx-auto mt-6 max-w-6xl rounded-2xl border border-violet-100 bg-violet-50/60 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Award className="text-violet-600" size={22} />

            <p className="text-sm text-gray-700">
              Current leaderboard leader:
              <span className="ml-1 font-bold text-violet-700">
                {sortedStudents[0]?.name}
              </span>
              <span className="ml-2 font-semibold">
                ({Number(sortedStudents[0]?.score || 0).toFixed(2)}% average)
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default LeaderboardStats;
