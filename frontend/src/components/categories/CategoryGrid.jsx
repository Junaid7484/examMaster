import { useCallback, useEffect, useState } from "react";
import { Search, X, Layers3 } from "lucide-react";
import CategoryCard from "./CategoryCard";
import api from "../../services/api";

const CategoryGrid = () => {
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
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
      console.error("Failed to load categories:", err);
      setError("Unable to load categories. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = categories.filter((category) =>
    `${category.name || ""} ${category.description || ""}`
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <section className="px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-purple-600">
              Explore Subjects
            </span>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Browse All Categories
            </h2>

            <p className="mt-3 max-w-xl leading-7 text-slate-600">
              Choose a category and find tests that support your preparation.
            </p>
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search categories..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-11 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear category search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:bg-purple-50 hover:text-purple-700"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500">
            {loading
              ? "Loading categories..."
              : `${filteredCategories.length} categories found`}
          </p>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-3xl bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-3xl border border-red-100 bg-red-50 px-6 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-4 rounded-xl bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
            >
              Try Again
            </button>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category, index) => (
              <CategoryCard
                key={category._id || category.id || category.name}
                category={category}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-purple-600">
              <Layers3 size={29} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No Categories Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {searchQuery
                ? "Try another search term."
                : "No categories are available yet."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoryGrid;
