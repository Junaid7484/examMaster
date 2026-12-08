import { useEffect, useMemo, useState } from "react";

import TestsHero from "../components/tests/TestsHero";
import TestSearch from "../components/tests/TestSearch";
import TestFilters from "../components/tests/TestFilters";
import TestGrid from "../components/tests/TestGrid";
import TestsCTA from "../components/tests/TestsCTA";

import api from "../services/api";
import { categories as categoryData } from "../data/homeData";

import {
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const AllTests = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [difficultyFilter, setDifficultyFilter] = useState("All Levels");
  const [priceFilter, setPriceFilter] = useState("All Prices");

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 9;

  // Fetch tests from MongoDB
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
  }, [searchQuery, categoryFilter, difficultyFilter, priceFilter, page]);

  // Category options
  const categoryOptions = useMemo(() => {
    const names = [
      ...categoryData.map((item) =>
        typeof item === "string" ? item : item.name,
      ),
      ...tests.map((test) => test.category),
    ];

    return [...new Set(names.filter(Boolean))];
  }, [tests]);

  // Difficulty options
  const difficultyOptions = ["Beginner", "Intermediate", "Advanced"];

  // Reset filters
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

  return (
    <>
      <TestsHero />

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
            onClick={() => setPage((previous) => previous)}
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
