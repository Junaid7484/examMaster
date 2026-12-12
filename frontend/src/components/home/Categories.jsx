import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Code,
  FlaskConical,
  Globe,
  GraduationCap,
  Landmark,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const categoryStyles = [
  {
    icon: BookOpen,
    color: "bg-violet-100 text-violet-700",
  },
  {
    icon: Calculator,
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: FlaskConical,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: Code,
    color: "bg-amber-100 text-amber-700",
  },
  {
    icon: Globe,
    color: "bg-pink-100 text-pink-700",
  },
  {
    icon: Landmark,
    color: "bg-indigo-100 text-indigo-700",
  },
];

const getCategoryDescription = (name) =>
  `Explore practice tests and improve your knowledge in ${name}.`;

const formatCategory = (category, index) => {
  const name =
    typeof category === "string"
      ? category.trim()
      : String(
          category?.name || category?.category || category?._id || "",
        ).trim();

  if (!name) return null;

  const style = categoryStyles[index % categoryStyles.length];

  const testCount = Number(
    category?.tests ?? category?.count ?? category?.totalTests ?? 0,
  );

  return {
    id: category?._id || category?.id || name,
    name,
    tests: Number.isFinite(testCount) ? testCount : 0,
    description: category?.description || getCategoryDescription(name),
    icon: style.icon,
    color: style.color,
  };
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tests/public/overview");

      const categoryData = response.data?.data?.categories;

      if (!Array.isArray(categoryData)) {
        throw new Error("Categories data is not available.");
      }

      const formattedCategories = categoryData
        .map(formatCategory)
        .filter(Boolean);

      setCategories(formattedCategories);
    } catch (err) {
      console.error("Categories fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load categories. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24" id="categories">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Heading */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-extrabold tracking-[0.2em] text-violet-700">
              EXPLORE SUBJECTS
            </p>

            <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Find Your Area of Excellence
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Explore tests across different subjects and skill levels. Discover
              your strengths and improve your knowledge.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
          >
            View All
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="min-h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="h-14 w-14 rounded-2xl bg-violet-100" />
                <div className="mt-6 h-5 w-32 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-3/4 rounded bg-slate-100" />
                <div className="mt-8 h-4 w-full rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : categories.length > 0 ? (
          /* Categories */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  to="/categories"
                  key={category.id}
                  className="group flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100"
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} transition duration-300 group-hover:scale-110`}
                  >
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-lg font-extrabold text-slate-900 transition group-hover:text-violet-700">
                    {category.name}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                    {category.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-bold text-violet-700">
                      {category.tests} {category.tests === 1 ? "Test" : "Tests"}
                    </span>

                    <ArrowRight
                      size={18}
                      className="text-slate-400 transition duration-300 group-hover:translate-x-1 group-hover:text-violet-700"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
            <GraduationCap className="mx-auto text-violet-400" size={38} />

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No categories available
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Categories will appear here when tests are published.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Categories;
