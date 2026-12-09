import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Clock,
  ArrowRight,
  Search,
  FileQuestion,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const FeaturedTests = () => {
  const [search, setSearch] = useState("");
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeaturedTests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tests/public/overview");

      const featuredTests = response.data?.data?.featuredTests;

      if (!Array.isArray(featuredTests)) {
        throw new Error("Featured tests data is not available.");
      }

      setTests(featuredTests);
    } catch (err) {
      console.error("Featured tests fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load featured tests. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeaturedTests();
  }, [fetchFeaturedTests]);

  const filteredTests = tests.filter((test) =>
    `${test.title || ""} ${test.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const getQuestionCount = (test) => {
    if (typeof test.questions === "number") {
      return test.questions;
    }

    if (Array.isArray(test.questions)) {
      return test.questions.length;
    }

    return test.totalQuestions ?? 0;
  };

  const getDuration = (duration) => {
    if (typeof duration === "number") {
      return `${duration} min`;
    }

    return duration || "Not specified";
  };

  const isFreeTest = (test) => {
    return (
      test.accessType?.toLowerCase() === "free" || Number(test.price || 0) === 0
    );
  };

  const getPriceLabel = (test) => {
    if (isFreeTest(test)) {
      return "Free";
    }

    return `₹${Number(test.price || 0).toLocaleString("en-IN")}`;
  };

  return (
    <section className="bg-violet-50/60 py-16 sm:py-20 lg:py-24" id="tests">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-[0.2em] text-violet-700">
              POPULAR EXAMINATIONS
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Start Your Next Challenge
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Choose a test, challenge yourself and put your knowledge to work.
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-2xl border border-violet-100 bg-white px-4 py-3 shadow-sm transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-100 md:max-w-sm">
            <Search className="shrink-0 text-violet-600" size={20} />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tests or subjects..."
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-violet-100 bg-white p-6"
              >
                <div className="flex justify-between">
                  <div className="h-12 w-12 rounded-xl bg-violet-100" />
                  <div className="h-8 w-16 rounded-full bg-slate-100" />
                </div>

                <div className="mt-6 h-3 w-24 rounded bg-violet-100" />
                <div className="mt-3 h-6 w-3/4 rounded bg-slate-100" />
                <div className="mt-8 h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>

            <button
              onClick={fetchFeaturedTests}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : filteredTests.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTests.map((test) => (
              <article
                key={test._id || test.id}
                className="flex flex-col rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <FileQuestion size={25} />
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold ${
                      isFreeTest(test)
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {getPriceLabel(test)}
                  </span>
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-wider text-violet-700">
                  {test.category || "General"}
                </p>

                <h3 className="mt-2 text-lg font-extrabold leading-snug text-slate-900">
                  {test.title || "Untitled Test"}
                </h3>

                <div className="mt-6 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-2">
                    <BookOpen size={16} className="text-violet-600" />
                    {getQuestionCount(test)} Questions
                  </span>

                  <span className="flex items-center gap-2">
                    <Clock size={16} className="text-violet-600" />
                    {getDuration(test.duration)}
                  </span>
                </div>

                <div className="mt-auto mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-600">
                    {test.difficulty || "All Levels"}
                  </span>

                  <Link
                    to="/tests"
                    className="inline-flex items-center gap-2 text-sm font-bold text-violet-700 transition hover:text-violet-900"
                  >
                    Explore
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-violet-100 bg-white px-5 py-14 text-center">
            <Search className="mx-auto text-violet-400" size={35} />

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              {tests.length === 0
                ? "No featured tests available"
                : "No tests found"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {tests.length === 0
                ? "Published tests will appear here when they become available."
                : "Try searching with a different subject or test name."}
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            to="/tests"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:bg-violet-800"
          >
            Explore All Tests
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedTests;
