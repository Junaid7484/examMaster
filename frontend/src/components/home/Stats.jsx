import { useCallback, useEffect, useState } from "react";
import { Users, BookOpen, Brain, Trophy, RefreshCw } from "lucide-react";
import api from "../../services/api";

const formatNumber = (value) => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }

  return value.toLocaleString("en-IN");
};

const Stats = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tests/public/overview");

      const data = response.data?.data?.statistics;

      if (!data) {
        throw new Error("Statistics are not available.");
      }

      setStatistics(data);
    } catch (err) {
      console.error("Failed to load homepage statistics:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load statistics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  const stats = [
    {
      label: "Registered Students",
      value: formatNumber(statistics?.totalStudents),
      icon: Users,
    },
    {
      label: "Available Tests",
      value: formatNumber(statistics?.totalTests),
      icon: BookOpen,
    },
    {
      label: "Practice Questions",
      value: formatNumber(statistics?.totalQuestions),
      icon: Brain,
    },
    {
      label: "Learning Access",
      value: "24/7",
      icon: Trophy,
    },
  ];

  return (
    <section className="border-y border-violet-100 bg-white py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-violet-50 sm:gap-4 sm:p-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 sm:h-14 sm:w-14">
                  <Icon size={25} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {loading ? "..." : item.value}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mt-5 flex flex-col items-center justify-center gap-2 text-center sm:flex-row">
            <p className="text-sm text-slate-500">{error}</p>

            <button
              type="button"
              onClick={fetchStatistics}
              disabled={loading}
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 transition hover:text-violet-800 disabled:opacity-50"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Stats;
