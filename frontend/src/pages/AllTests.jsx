import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import TestsHero from "../components/tests/TestsHero";
import TestSearch from "../components/tests/TestSearch";
import TestFilters from "../components/tests/TestFilters";
import TestGrid from "../components/tests/TestGrid";
import TestsCTA from "../components/tests/TestsCTA";

import api from "../services/api";

import {
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ArrowRight,
} from "lucide-react";

const AllTests = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [difficultyFilter, setDifficultyFilter] = useState("All Levels");
  const [priceFilter, setPriceFilter] = useState("All Prices");

  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [retryCount, setRetryCount] = useState(0);

  const limit = 9;

  // Fetch active examination categories from backend.
  useEffect(() => {
    let ignore = false;

    const fetchCategories = async () => {
      try {
        const response = await api.get("/exam-categories");

        if (ignore) return;

        const data = response.data?.data || response.data;

        const fetchedCategories = Array.isArray(data)
          ? data
          : data?.categories || [];

        setCategories(
          fetchedCategories.filter((category) => category?.isActive !== false),
        );
      } catch (err) {
        if (!ignore) {
          console.error("Unable to load examination categories:", err);
        }
      }
    };

    fetchCategories();

    return () => {
      ignore = true;
    };
  }, []);

  // Fetch tests from MongoDB.
  useEffect(() => {
    let ignore = false;

    const fetchTests = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          limit,
        };

        if (searchQuery.trim()) {
          params.search = searchQuery.trim();
        }

        if (categoryFilter !== "All Categories") {
          params.category = categoryFilter;
        }

        if (difficultyFilter !== "All Levels") {
          params.difficulty = difficultyFilter;
        }

        if (priceFilter !== "All Prices") {
          params.accessType = priceFilter.toLowerCase();
        }

        const response = await api.get("/tests", { params });

        if (ignore) return;

        const responseData = response.data?.data || response.data;

        const fetchedTests = Array.isArray(responseData)
          ? responseData
          : responseData.tests || [];

        setTests(fetchedTests);

        const pagination = responseData.pagination || responseData;

        setTotalPages(
          Math.max(1, Number(pagination.totalPages || pagination.pages || 1)),
        );
      } catch (err) {
        if (ignore) return;

        setError(
          err.response?.data?.message ||
            "Unable to load tests. Please check your connection and try again.",
        );

        setTests([]);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    const debounce = setTimeout(fetchTests, 350);

    return () => {
      ignore = true;
      clearTimeout(debounce);
    };
  }, [
    searchQuery,
    categoryFilter,
    difficultyFilter,
    priceFilter,
    page,
    retryCount,
  ]);

  // Dynamic category options from backend and existing tests.
  const categoryOptions = useMemo(() => {
    const names = [
      ...categories.map((item) => item.name),
      ...tests.map((test) => test.category),
    ];

    return [...new Set(names.filter(Boolean))];
  }, [categories, tests]);

  // Difficulty options.
  const difficultyOptions = ["Beginner", "Intermediate", "Advanced"];

  // Reset filters.
  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("All Categories");
    setDifficultyFilter("All Levels");
    setPriceFilter("All Prices");
    setPage(1);
  };

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  // Retry failed test requests.
  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  return (
    <>
      <TestsHero />

      {/* Academic test-series browser entry point */}
      <section className="bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-violet-600 p-3 text-white shadow-lg">
                <GraduationCap size={28} />
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Explore Class-Wise Test Series
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                  Choose your school class or competitive examination, explore
                  subjects, and practise with chapter-wise tests.
                </p>
              </div>
            </div>

            <Link
              to="/tests/browse"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-violet-700"
            >
              Browse Examinations
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <TestSearch
        searchQuery={searchQuery}
        setSearchQuery={handleFilterChange(setSearchQuery)}
      />

      <TestFilters
        categories={categoryOptions}
        difficulties={difficultyOptions}
        categoryFilter={categoryFilter}
        setCategoryFilter={handleFilterChange(setCategoryFilter)}
        difficultyFilter={difficultyFilter}
        setDifficultyFilter={handleFilterChange(setDifficultyFilter)}
        priceFilter={priceFilter}
        setPriceFilter={handleFilterChange(setPriceFilter)}
        onReset={resetFilters}
      />

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center">
          <div className="text-center">
            <LoaderCircle
              size={38}
              className="mx-auto animate-spin text-violet-700"
            />

            <p className="mt-4 text-sm font-semibold text-gray-500">
              Loading available tests...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="mx-auto my-10 max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle size={30} className="mx-auto text-red-600" />

          <h3 className="mt-3 font-bold text-red-800">Unable to Load Tests</h3>

          <p className="mt-2 text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Test listing */}
      {!loading && !error && (
        <>
          <TestGrid tests={tests} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 px-5 pb-12">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
                className="flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <span className="text-sm font-bold text-gray-600">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
                className="flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}

      <TestsCTA />
    </>
  );
};

export default AllTests;
