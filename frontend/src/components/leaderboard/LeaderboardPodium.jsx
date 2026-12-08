import {
  Crown,
  Medal,
  Trophy,
  Target,
  ClipboardList,
  Award,
} from "lucide-react";

const styles = {
  1: {
    icon: Trophy,
    color: "border-yellow-300 bg-gradient-to-b from-yellow-50 to-white",
    iconColor: "text-yellow-500",
    label: "1st Place",
    medal: "bg-yellow-100 text-yellow-700",
    accent: "text-yellow-700",
  },
  2: {
    icon: Medal,
    color: "border-gray-300 bg-gradient-to-b from-gray-100 to-white",
    iconColor: "text-gray-500",
    label: "2nd Place",
    medal: "bg-gray-200 text-gray-700",
    accent: "text-gray-700",
  },
  3: {
    icon: Award,
    color: "border-orange-300 bg-gradient-to-b from-orange-50 to-white",
    iconColor: "text-orange-500",
    label: "3rd Place",
    medal: "bg-orange-100 text-orange-700",
    accent: "text-orange-700",
  },
};

const LeaderboardPodium = ({ students = [] }) => {
  const topThree = [...students]
    .sort((a, b) => Number(a.rank) - Number(b.rank))
    .slice(0, 3);

  const displayOrder = [
    topThree.find((student) => Number(student.rank) === 2),
    topThree.find((student) => Number(student.rank) === 1),
    topThree.find((student) => Number(student.rank) === 3),
  ].filter(Boolean);

  return (
    <section className="px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
            Hall of Fame
          </span>

          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Top Performers
          </h2>

          <p className="mt-3 text-gray-500">
            Celebrating our highest-ranked students.
          </p>
        </div>

        {displayOrder.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-violet-200 p-10 text-center text-gray-500">
            No leaderboard results available yet.
          </div>
        ) : (
          <div className="grid items-end gap-5 md:grid-cols-3">
            {displayOrder.map((student) => {
              const rank = Number(student.rank);
              const style = styles[rank];
              const Icon = style.icon;

              return (
                <div
                  key={student.id ?? student.rank}
                  className={`relative rounded-3xl border p-7 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl ${style.color} ${
                    rank === 1 ? "md:-translate-y-5 md:py-10" : ""
                  }`}
                >
                  {rank === 1 && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-yellow-500 px-5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md">
                      Champion
                    </div>
                  )}

                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md">
                    <Icon size={34} className={style.iconColor} />
                  </div>

                  <span
                    className={`inline-flex rounded-full px-4 py-1 text-xs font-bold ${style.medal}`}
                  >
                    {style.label}
                  </span>

                  <div className="mx-auto mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-xl font-extrabold text-violet-700">
                    {student.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>

                  <h3 className="mt-3 break-words text-xl font-bold text-gray-900">
                    {student.name || "Student"}
                  </h3>

                  <div className="mt-5">
                    <p className="text-3xl font-extrabold text-violet-700">
                      {Number(student.score || 0).toFixed(2)}%
                    </p>

                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Average Score
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-gray-200/70 pt-5">
                    <div className="rounded-xl bg-white/80 p-3">
                      <Target
                        size={17}
                        className="mx-auto mb-2 text-violet-600"
                      />
                      <p className="text-lg font-bold text-gray-900">
                        {Number(student.bestScore || 0).toFixed(2)}%
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                        Best Score
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/80 p-3">
                      <ClipboardList
                        size={17}
                        className="mx-auto mb-2 text-violet-600"
                      />
                      <p className="text-lg font-bold text-gray-900">
                        {student.totalAttempts || 0}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                        Attempts
                      </p>
                    </div>
                  </div>

                  <div
                    className={`mt-5 flex items-center justify-center gap-2 text-sm font-bold ${style.accent}`}
                  >
                    <Medal size={17} />
                    Rank #{student.rank}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default LeaderboardPodium;
