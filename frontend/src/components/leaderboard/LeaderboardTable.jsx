import { Medal, Trophy, Award, Target, ClipboardList } from "lucide-react";

const LeaderboardTable = ({ students = [] }) => {
  const sortedStudents = [...students].sort(
    (a, b) => Number(a.rank) - Number(b.rank),
  );

  const getRankStyle = (rank) => {
    if (Number(rank) === 1) {
      return {
        icon: <Trophy size={20} className="text-yellow-500" />,
        badge: "bg-yellow-50 text-yellow-700",
      };
    }

    if (Number(rank) === 2) {
      return {
        icon: <Medal size={20} className="text-gray-400" />,
        badge: "bg-gray-100 text-gray-700",
      };
    }

    if (Number(rank) === 3) {
      return {
        icon: <Award size={20} className="text-orange-500" />,
        badge: "bg-orange-50 text-orange-700",
      };
    }

    return {
      icon: null,
      badge: "bg-violet-50 text-violet-700",
    };
  };

  return (
    <section className="px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7">
          <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
            Rankings
          </span>

          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Student Rankings
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Performance rankings based on average test percentage.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-violet-50">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">
                    Rank
                  </th>

                  <th className="px-6 py-4 text-sm font-bold text-gray-700">
                    Student
                  </th>

                  <th className="px-6 py-4 text-right text-sm font-bold text-gray-700">
                    Average Score
                  </th>

                  <th className="px-6 py-4 text-right text-sm font-bold text-gray-700">
                    Best Score
                  </th>

                  <th className="px-6 py-4 text-right text-sm font-bold text-gray-700">
                    Attempts
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {sortedStudents.map((student) => {
                  const rankStyle = getRankStyle(student.rank);

                  return (
                    <tr
                      key={student.id ?? student.rank}
                      className="transition hover:bg-violet-50/50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-full ${rankStyle.badge}`}
                          >
                            {rankStyle.icon || (
                              <span className="text-sm font-bold">
                                #{student.rank}
                              </span>
                            )}
                          </div>

                          <span className="text-sm font-bold text-gray-700">
                            #{student.rank}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">
                            {student.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {student.name || "Student"}
                            </p>

                            {Number(student.rank) <= 3 && (
                              <p className="mt-0.5 text-xs font-medium text-violet-600">
                                Top {student.rank} performer
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <span className="inline-flex items-center gap-1 font-bold text-violet-700">
                          <Target size={15} />
                          {Number(student.score || 0).toFixed(2)}%
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right font-semibold text-gray-700">
                        {Number(student.bestScore || 0).toFixed(2)}%
                      </td>

                      <td className="px-6 py-5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700">
                          <ClipboardList size={14} />
                          {student.totalAttempts || 0}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {sortedStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-10 text-center text-gray-500"
                    >
                      No students to display yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeaderboardTable;
