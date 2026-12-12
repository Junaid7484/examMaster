import { useCallback, useEffect, useState } from "react";
import { BookOpen, Layers3, GraduationCap } from "lucide-react";
import api from "../../services/api";

const CategoryStats = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/exam-categories");

      const categoryData = response.data?.categories;

      setCategories(Array.isArray(categoryData) ? categoryData : []);
    } catch (err) {
      console.error("Failed to load category statistics:", err);
      setError("Unable to load category statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const stats = [
    {
      label: "Learning Categories",
      value: loading ? "..." : categories.length,
      icon: Layers3,
    },
    {
      label: "Listed Tests",
      value: "Explore Tests",
      icon: BookOpen,
    },
    {
      label: "For Every Learner",
      value: "All Levels",
      icon: GraduationCap,
    },
  ];

  return (
    <section className="relative z-10 px-5 sm:px-8">
      <div className="mx-auto -mt-8 grid max-w-7xl gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-lg shadow-purple-100/40"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Icon size={24} />
              </div>

              <div>
                <p className="text-2xl font-extrabold text-slate-900">
                  {stat.value}
                </p>

                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mx-auto mt-4 max-w-7xl text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={fetchCategories}
            className="mt-2 text-sm font-semibold text-purple-700 hover:text-purple-800"
          >
            Try Again
          </button>
        </div>
      )}
    </section>
  );
};

export default CategoryStats;
