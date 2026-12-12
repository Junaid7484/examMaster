import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileQuestion,
  GraduationCap,
  LoaderCircle,
  Search,
  SlidersHorizontal,
  X,
  Layers3,
  BookMarked,
  Lock,
  Unlock,
} from "lucide-react";

import api from "../services/api";

// ======================================================
// HELPERS
// ======================================================

const extractList = (response, key) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const isActiveItem = (item) => item?.isActive !== false;

const matchesSearch = (item, search) =>
  `${item?.name || ""} ${item?.title || ""} ${item?.description || ""}`
    .toLowerCase()
    .includes(search.trim().toLowerCase());

// Supports both populated MongoDB references and plain IDs.
const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }
  return String(value);
};

const getSeriesTypeLabel = (type) => {
  const labels = {
    "chapter-wise": "Chapter-wise Series",
    "full-length": "Full-length Series",
    "topic-wise": "Topic-wise Series",
    "mock-test": "Mock Test Series",
  };

  return labels[String(type || "").toLowerCase()] || "Practice Series";
};

// ======================================================
// COMPONENT
// ======================================================

const ExamCategoryBrowser = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedCategoryId = searchParams.get("category");

  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [series, setSeries] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [tests, setTests] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedSeries, setSelectedSeries] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");

  const [search, setSearch] = useState("");
  const [accessType, setAccessType] = useState("all");

  const [loading, setLoading] = useState({
    categories: true,
    subjects: false,
    details: false,
    tests: false,
  });

  const [error, setError] = useState("");

  // ======================================================
  // LOAD EXAMINATION CATEGORIES
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        setLoading((previous) => ({
          ...previous,
          categories: true,
        }));

        const response = await api.get("/exam-categories");

        if (active) {
          setCategories(
            extractList(response, "categories").filter(isActiveItem),
          );
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, "Unable to load examination categories."),
          );
        }
      } finally {
        if (active) {
          setLoading((previous) => ({
            ...previous,
            categories: false,
          }));
        }
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  // ======================================================
  // SYNCHRONIZE CATEGORY WITH URL
  // ======================================================

  useEffect(() => {
    if (loading.categories) return;

    if (!requestedCategoryId) {
      setSelectedCategory(null);
      return;
    }

    const matchingCategory = categories.find(
      (category) => category._id === requestedCategoryId,
    );

    if (matchingCategory) {
      setSelectedCategory((previous) =>
        previous?._id === matchingCategory._id ? previous : matchingCategory,
      );
    } else {
      setSelectedCategory(null);
    }
  }, [categories, requestedCategoryId, loading.categories]);

  // ======================================================
  // LOAD SUBJECTS
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadSubjects = async () => {
      setSubjects([]);
      setSeries([]);
      setChapters([]);
      setTests([]);

      setSelectedSubject(null);
      setSelectedSeries("");
      setSelectedChapter("");

      if (!selectedCategory?._id) {
        setLoading((previous) => ({
          ...previous,
          subjects: false,
          details: false,
          tests: false,
        }));
        return;
      }

      try {
        setLoading((previous) => ({
          ...previous,
          subjects: true,
        }));

        setError("");

        const response = await api.get(
          `/subjects/category/${selectedCategory._id}`,
        );

        if (active) {
          setSubjects(extractList(response, "subjects").filter(isActiveItem));
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load subjects."));
        }
      } finally {
        if (active) {
          setLoading((previous) => ({
            ...previous,
            subjects: false,
          }));
        }
      }
    };

    loadSubjects();

    return () => {
      active = false;
    };
  }, [selectedCategory]);

  // ======================================================
  // LOAD TEST SERIES AND CHAPTERS
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadSubjectDetails = async () => {
      setSeries([]);
      setChapters([]);
      setTests([]);

      setSelectedSeries("");
      setSelectedChapter("");

      if (!selectedSubject?._id) {
        setLoading((previous) => ({
          ...previous,
          details: false,
          tests: false,
        }));
        return;
      }

      try {
        setLoading((previous) => ({
          ...previous,
          details: true,
        }));

        setError("");

        const [seriesResponse, chaptersResponse] = await Promise.all([
          api.get(`/test-series/subject/${selectedSubject._id}`),
          api.get(`/chapters/subject/${selectedSubject._id}`),
        ]);

        if (active) {
          setSeries(extractList(seriesResponse, "series").filter(isActiveItem));

          setChapters(
            extractList(chaptersResponse, "chapters").filter(isActiveItem),
          );
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, "Unable to load test series and chapters."),
          );
        }
      } finally {
        if (active) {
          setLoading((previous) => ({
            ...previous,
            details: false,
          }));
        }
      }
    };

    loadSubjectDetails();

    return () => {
      active = false;
    };
  }, [selectedSubject]);

  // ======================================================
  // LOAD TESTS
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadTests = async () => {
      setTests([]);

      if (!selectedCategory?._id || !selectedSubject?._id) {
        setLoading((previous) => ({
          ...previous,
          tests: false,
        }));
        return;
      }

      try {
        setLoading((previous) => ({
          ...previous,
          tests: true,
        }));

        setError("");

        const params = {
          examCategory: selectedCategory._id,
          subjectRef: selectedSubject._id,
        };

        if (selectedSeries) {
          params.testSeries = selectedSeries;
        }

        if (selectedChapter) {
          params.chapter = selectedChapter;
        }

        if (accessType !== "all") {
          params.accessType = accessType;
        }

        const response = await api.get("/tests", { params });

        if (active) {
          setTests(extractList(response, "tests"));
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load tests."));
        }
      } finally {
        if (active) {
          setLoading((previous) => ({
            ...previous,
            tests: false,
          }));
        }
      }
    };

    loadTests();

    return () => {
      active = false;
    };
  }, [
    selectedCategory,
    selectedSubject,
    selectedSeries,
    selectedChapter,
    accessType,
  ]);

  // ======================================================
  // SEARCH FILTERS
  // ======================================================

  const filteredCategories = categories.filter((category) =>
    matchesSearch(category, search),
  );

  const filteredSubjects = subjects.filter((subject) =>
    matchesSearch(subject, search),
  );

  const filteredSeries = series.filter((item) => matchesSearch(item, search));

  const filteredChapters = chapters.filter((item) =>
    matchesSearch(item, search),
  );

  const filteredTests = tests.filter((test) => matchesSearch(test, search));

  // ======================================================
  // TEST SERIES DETAILS
  // ======================================================

  const selectedSeriesData = series.find((item) => item._id === selectedSeries);

  const selectedSeriesTests = selectedSeries
    ? tests.filter((test) => getId(test.testSeries) === selectedSeries)
    : [];

  const selectedSeriesChapters = selectedSeries
    ? chapters.filter((chapter) =>
        selectedSeriesTests.some((test) => getId(test.chapter) === chapter._id),
      )
    : [];

  const selectedSeriesFreeTests = selectedSeriesTests.filter(
    (test) => test.accessType !== "paid",
  ).length;

  const selectedSeriesPaidTests = selectedSeriesTests.filter(
    (test) => test.accessType === "paid",
  ).length;

  // ======================================================
  // NAVIGATION HANDLERS
  // ======================================================

  const resetBrowser = () => {
    setSelectedCategory(null);
    setSelectedSubject(null);
    setSelectedSeries("");
    setSelectedChapter("");

    setSearch("");
    setAccessType("all");

    setSubjects([]);
    setSeries([]);
    setChapters([]);
    setTests([]);

    setError("");
    setSearchParams({});
  };

  const selectCategory = (category) => {
    setSelectedCategory(category);
    setSelectedSubject(null);
    setSelectedSeries("");
    setSelectedChapter("");

    setSearch("");
    setAccessType("all");
    setError("");

    setSearchParams({
      category: category._id,
    });
  };

  const selectSubject = (subject) => {
    setSelectedSubject(subject);
    setSelectedSeries("");
    setSelectedChapter("");
    setSearch("");
    setError("");
  };

  const changeCategory = () => {
    setSelectedSubject(null);
    setSelectedSeries("");
    setSelectedChapter("");
    setSearch("");
    setAccessType("all");
    setError("");
  };

  const changeSubject = () => {
    setSelectedSubject(null);
    setSelectedSeries("");
    setSelectedChapter("");
    setSearch("");
    setError("");
  };

  const showCategoryList = !selectedCategory;
  const showSubjectList = selectedCategory && !selectedSubject;
  const showTests = selectedCategory && selectedSubject;

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-700 px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3">
              <GraduationCap size={28} />
            </div>

            <div>
              <p className="text-sm font-medium text-violet-100">
                ExamMaster Learning
              </p>

              <h1 className="text-2xl font-extrabold sm:text-4xl">
                Explore Test Series
              </h1>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-violet-100 sm:text-base">
            Choose your class or competitive examination, explore subjects, and
            practise with organized chapter-wise tests.
          </p>

          <div className="mt-7 flex max-w-2xl items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl">
            <Search className="shrink-0 text-gray-400" size={20} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                showCategoryList
                  ? "Search classes or examinations..."
                  : showSubjectList
                    ? "Search subjects..."
                    : "Search tests, series or chapters..."
              }
              className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* BREADCRUMB */}
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <button
            type="button"
            onClick={resetBrowser}
            className="font-semibold text-violet-700 hover:text-violet-900"
          >
            All Examinations
          </button>

          {selectedCategory && (
            <>
              <ChevronRight size={16} />

              <button
                type="button"
                onClick={changeCategory}
                className={
                  selectedSubject
                    ? "font-semibold text-violet-700 hover:text-violet-900"
                    : "font-semibold text-gray-800"
                }
              >
                {selectedCategory.name}
              </button>
            </>
          )}

          {selectedSubject && (
            <>
              <ChevronRight size={16} />

              <span className="font-semibold text-gray-800">
                {selectedSubject.name}
              </span>
            </>
          )}
        </div>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* ==================================================
            STEP 1: EXAMINATION / CLASS SELECTION
        ================================================== */}

        {showCategoryList && (
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-violet-700">STEP 01</p>

                <h2 className="mt-1 text-2xl font-extrabold text-gray-900">
                  Choose Your Examination
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Select your school class or competitive examination.
                </p>
              </div>

              <span className="rounded-full bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700">
                {categories.length} examinations
              </span>
            </div>

            {loading.categories ? (
              <div className="flex min-h-52 items-center justify-center">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-violet-600"
                />
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                <GraduationCap size={36} className="mx-auto text-gray-300" />

                <h3 className="mt-3 font-bold text-gray-800">
                  No examinations found
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Try another search or check back later.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((category) => (
                  <button
                    type="button"
                    key={category._id}
                    onClick={() => selectCategory(category)}
                    className="group rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="rounded-xl bg-violet-100 p-3 text-violet-700 transition group-hover:bg-violet-600 group-hover:text-white">
                        <GraduationCap size={25} />
                      </div>

                      <ArrowRight
                        size={20}
                        className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-violet-600"
                      />
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-gray-900">
                      {category.name}
                    </h3>

                    <p className="mt-2 min-h-10 text-sm leading-6 text-gray-500">
                      {category.description ||
                        (category.categoryType === "school"
                          ? "Explore class-wise subjects and chapter tests."
                          : "Explore examination subjects and practice tests.")}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-600">
                        {category.categoryType || "Examination"}
                      </span>

                      <span className="text-sm font-semibold text-violet-700">
                        Explore
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================================================
            STEP 2: SUBJECT SELECTION
        ================================================== */}

        {showSubjectList && (
          <section>
            <div className="mb-6">
              <p className="text-sm font-semibold text-violet-700">STEP 02</p>

              <h2 className="mt-1 text-2xl font-extrabold text-gray-900">
                {selectedCategory.name} Subjects
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Select a subject to explore its test series and chapters.
              </p>
            </div>

            {loading.subjects ? (
              <div className="flex min-h-52 items-center justify-center">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-violet-600"
                />
              </div>
            ) : filteredSubjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                <BookOpen size={36} className="mx-auto text-gray-300" />

                <h3 className="mt-3 font-bold text-gray-800">
                  No subjects available
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Subjects for this examination have not been added yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSubjects.map((subject) => (
                  <button
                    type="button"
                    key={subject._id}
                    onClick={() => selectSubject(subject)}
                    className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
                  >
                    <div className="rounded-xl bg-indigo-50 p-4 text-indigo-700 group-hover:bg-violet-100 group-hover:text-violet-700">
                      <BookOpen size={25} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-900">
                        {subject.name}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                        {subject.description || "Explore subject tests"}
                      </p>
                    </div>

                    <ArrowRight
                      size={19}
                      className="shrink-0 text-gray-300 group-hover:text-violet-600"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================================================
            STEP 3: SERIES, CHAPTERS AND TESTS
        ================================================== */}

        {showTests && (
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-violet-700">STEP 03</p>

                <h2 className="mt-1 text-2xl font-extrabold text-gray-900">
                  {selectedSubject.name} Tests
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Choose a test series or chapter to narrow your practice.
                </p>
              </div>

              <button
                type="button"
                onClick={changeSubject}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:border-violet-200 hover:text-violet-700"
              >
                <ArrowLeft size={16} />
                Change Subject
              </button>
            </div>

            {/* FILTERS */}
            <div className="mb-7 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <SlidersHorizontal size={19} className="text-violet-600" />

                <h3 className="font-bold text-gray-900">Filter Your Tests</h3>
              </div>

              {loading.details ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <LoaderCircle
                    size={17}
                    className="animate-spin text-violet-600"
                  />
                  Loading test series and chapters...
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {/* TEST SERIES */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Test Series
                    </label>

                    <select
                      value={selectedSeries}
                      onChange={(event) =>
                        setSelectedSeries(event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    >
                      <option value="">All Test Series</option>

                      {filteredSeries.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ))}
                    </select>

                    <p className="mt-1 text-xs text-gray-400">
                      {series.length} available series
                    </p>
                  </div>

                  {/* CHAPTER */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Chapter
                    </label>

                    <select
                      value={selectedChapter}
                      onChange={(event) =>
                        setSelectedChapter(event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    >
                      <option value="">All Chapters</option>

                      {filteredChapters.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ))}
                    </select>

                    <p className="mt-1 text-xs text-gray-400">
                      {chapters.length} available chapters
                    </p>
                  </div>

                  {/* ACCESS TYPE */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Test Access
                    </label>

                    <select
                      value={accessType}
                      onChange={(event) => setAccessType(event.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    >
                      <option value="all">Free & Paid</option>
                      <option value="free">Free Tests</option>
                      <option value="paid">Paid Tests</option>
                    </select>
                  </div>
                </div>
              )}

              {(selectedSeries || selectedChapter || accessType !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSeries("");
                    setSelectedChapter("");
                    setAccessType("all");
                  }}
                  className="mt-4 text-sm font-semibold text-violet-700 hover:text-violet-900"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* ==================================================
                TEST SERIES DETAILS
            ================================================== */}

            {selectedSeriesData && (
              <div className="mb-8 overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
                <div className="bg-gradient-to-r from-violet-700 to-indigo-700 p-6 text-white sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-white/15 p-3">
                        <Layers3 size={26} />
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
                          Selected Test Series
                        </p>

                        <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
                          {selectedSeriesData.name}
                        </h3>

                        <p className="mt-2 text-sm text-violet-100">
                          {getSeriesTypeLabel(
                            selectedSeriesData.seriesType ||
                              selectedSeriesData.type,
                          )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedSeries("")}
                      className="rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
                    >
                      Clear selection
                    </button>
                  </div>

                  <p className="mt-5 max-w-3xl text-sm leading-7 text-violet-100">
                    {selectedSeriesData.description ||
                      "Explore the tests included in this series and improve your subject knowledge through regular practice."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4 sm:p-6">
                  <div className="rounded-xl bg-violet-50 p-4">
                    <div className="flex items-center gap-2 text-violet-700">
                      <BookMarked size={18} />
                      <span className="text-xs font-semibold">Chapters</span>
                    </div>

                    <p className="mt-2 text-2xl font-extrabold text-gray-900">
                      {selectedSeriesChapters.length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-green-50 p-4">
                    <div className="flex items-center gap-2 text-green-700">
                      <Unlock size={18} />
                      <span className="text-xs font-semibold">Free Tests</span>
                    </div>

                    <p className="mt-2 text-2xl font-extrabold text-gray-900">
                      {selectedSeriesFreeTests}
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-50 p-4">
                    <div className="flex items-center gap-2 text-amber-700">
                      <Lock size={18} />
                      <span className="text-xs font-semibold">Paid Tests</span>
                    </div>

                    <p className="mt-2 text-2xl font-extrabold text-gray-900">
                      {selectedSeriesPaidTests}
                    </p>
                  </div>

                  <div className="rounded-xl bg-indigo-50 p-4">
                    <div className="flex items-center gap-2 text-indigo-700">
                      <FileQuestion size={18} />
                      <span className="text-xs font-semibold">Total Tests</span>
                    </div>

                    <p className="mt-2 text-2xl font-extrabold text-gray-900">
                      {selectedSeriesTests.length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TEST RESULTS */}
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Available Tests
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {loading.tests
                    ? "Loading tests..."
                    : `${filteredTests.length} tests found`}
                </p>
              </div>

              <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                <FileQuestion size={22} />
              </div>
            </div>

            {loading.tests ? (
              <div className="flex min-h-52 items-center justify-center rounded-2xl bg-white">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-violet-600"
                />
              </div>
            ) : filteredTests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                <Bookmark size={36} className="mx-auto text-gray-300" />

                <h3 className="mt-3 font-bold text-gray-800">No tests found</h3>

                <p className="mt-1 text-sm text-gray-500">
                  There are no published tests for this selection yet. Try
                  changing your filters or ask your administrator to publish
                  tests for this subject.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {filteredTests.map((test) => (
                  <article
                    key={test._id}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          test.accessType === "paid"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {test.accessType === "paid" ? "PAID TEST" : "FREE TEST"}
                      </span>

                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                        {test.difficulty || "Practice"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-gray-900">
                      {test.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                      {test.description || "Practise and improve your score."}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock3 size={17} className="text-violet-600" />
                        {test.duration || 0} minutes
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FileQuestion size={17} className="text-violet-600" />
                        {test.questions?.length ||
                          test.totalQuestions ||
                          0}{" "}
                        questions
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <div>
                        <p className="text-xs text-gray-400">Test price</p>

                        <p className="text-lg font-extrabold text-gray-900">
                          {test.accessType === "paid"
                            ? `₹${Number(test.price || 0).toFixed(2)}`
                            : "Free"}
                        </p>
                      </div>

                      <Link
                        to={`/student/tests/${test._id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                      >
                        Start Test
                        <ArrowRight size={17} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* FOOTER NOTE */}
        <div className="mt-12 flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-5">
          <CheckCircle2 size={21} className="mt-0.5 shrink-0 text-violet-700" />

          <div>
            <h3 className="font-bold text-violet-900">
              Your learning journey, organized
            </h3>

            <p className="mt-1 text-sm leading-6 text-violet-800">
              Tests are organized by examination, subject, series and chapter so
              you can focus on the topics you want to improve.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ExamCategoryBrowser;
