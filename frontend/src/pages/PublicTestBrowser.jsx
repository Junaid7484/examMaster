import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  Layers,
  FileText,
  Clock,
  Search,
  LoaderCircle,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  IndianRupee,
} from "lucide-react";

import api from "../services/api";

const extractList = (response, key) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
};

const getId = (value) => {
  if (!value) return "";
  return typeof value === "object" ? value._id || "" : value;
};

const PublicTestBrowser = () => {
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [seriesList, setSeriesList] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [tests, setTests] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedSeries, setSelectedSeries] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [accessType, setAccessType] = useState("");

  const [loading, setLoading] = useState({
    categories: true,
    subjects: false,
    structure: false,
    tests: false,
  });

  const [error, setError] = useState("");

  // Load active exam categories.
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
            extractList(response, "categories").filter(
              (item) => item?.isActive !== false,
            ),
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load examination categories.",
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

  // Load subjects whenever the category changes.
  useEffect(() => {
    let active = true;

    const loadSubjects = async () => {
      setSubjects([]);
      setSeriesList([]);
      setChapters([]);
      setTests([]);

      if (!selectedCategory) {
        setSelectedSubject("");
        setSelectedSeries("");
        setSelectedChapter("");
        return;
      }

      try {
        setLoading((previous) => ({
          ...previous,
          subjects: true,
        }));

        setError("");

        const response = await api.get(
          `/subjects/category/${selectedCategory}`,
        );

        if (active) {
          setSubjects(
            extractList(response, "subjects").filter(
              (item) => item?.isActive !== false,
            ),
          );
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Unable to load subjects.");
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

  // Load test series and chapters whenever the subject changes.
  useEffect(() => {
    let active = true;

    const loadAcademicStructure = async () => {
      setSeriesList([]);
      setChapters([]);
      setTests([]);

      if (!selectedSubject) {
        setSelectedSeries("");
        setSelectedChapter("");
        return;
      }

      try {
        setLoading((previous) => ({
          ...previous,
          structure: true,
        }));

        setError("");

        const [seriesResponse, chaptersResponse] = await Promise.all([
          api.get(`/test-series/subject/${selectedSubject}`),
          api.get(`/chapters/subject/${selectedSubject}`),
        ]);

        if (active) {
          setSeriesList(
            extractList(seriesResponse, "series").filter(
              (item) => item?.isActive !== false,
            ),
          );

          setChapters(
            extractList(chaptersResponse, "chapters").filter(
              (item) => item?.isActive !== false,
            ),
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load test series and chapters.",
          );
        }
      } finally {
        if (active) {
          setLoading((previous) => ({
            ...previous,
            structure: false,
          }));
        }
      }
    };

    loadAcademicStructure();

    return () => {
      active = false;
    };
  }, [selectedSubject]);

  // Load published tests for the selected academic structure.
  useEffect(() => {
    let active = true;

    const loadTests = async () => {
      setTests([]);

      if (!selectedCategory || !selectedSubject) return;

      try {
        setLoading((previous) => ({
          ...previous,
          tests: true,
        }));

        setError("");

        const params = {
          examCategory: selectedCategory,
          subjectRef: selectedSubject,
          limit: 50,
        };

        if (selectedSeries) params.testSeries = selectedSeries;
        if (selectedChapter) params.chapter = selectedChapter;
        if (difficulty) params.difficulty = difficulty;
        if (accessType) params.accessType = accessType;
        if (search.trim()) params.search = search.trim();

        const response = await api.get("/tests", { params });

        if (active) {
          setTests(extractList(response, "tests"));
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load published tests.",
          );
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
    difficulty,
    accessType,
    search,
  ]);

  const resetFilters = () => {
    setSelectedCategory("");
    setSelectedSubject("");
    setSelectedSeries("");
    setSelectedChapter("");
    setSearch("");
    setDifficulty("");
    setAccessType("");
    setTests([]);
    setError("");
  };

  const selectedCategoryData = categories.find(
    (item) => item._id === selectedCategory,
  );

  const selectedSubjectData = subjects.find(
    (item) => item._id === selectedSubject,
  );

  const selectedSeriesData = seriesList.find(
    (item) => item._id === selectedSeries,
  );

  const selectedChapterData = chapters.find(
    (item) => item._id === selectedChapter,
  );

  const selectClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-gray-100";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-800 via-violet-700 to-indigo-800 px-5 py-16 text-white sm:px-8 lg:py-20">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-indigo-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
            <GraduationCap size={18} />
            Explore ExamMaster Test Series
          </div>

          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">
            Find the Right Test for Your Exam Preparation
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-violet-100 sm:text-lg">
            Choose your class or competitive examination, explore subjects,
            select chapters and practice with structured test series.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-10 sm:px-8 lg:py-14">
        {/* Academic Selection */}
        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Browse Your Examination
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Follow the steps below to find your chapter-wise tests.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Category */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <GraduationCap size={17} className="text-violet-600" />
                1. Select Class / Exam
              </label>

              <select
                value={selectedCategory}
                disabled={loading.categories}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSubject("");
                  setSelectedSeries("");
                  setSelectedChapter("");
                  setError("");
                }}
                className={selectClass}
              >
                <option value="">
                  {loading.categories
                    ? "Loading examinations..."
                    : "Choose Class or Examination"}
                </option>

                {categories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <BookOpen size={17} className="text-violet-600" />
                2. Select Subject
              </label>

              <select
                value={selectedSubject}
                disabled={!selectedCategory || loading.subjects}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setSelectedSeries("");
                  setSelectedChapter("");
                  setError("");
                }}
                className={selectClass}
              >
                <option value="">
                  {!selectedCategory
                    ? "Choose examination first"
                    : loading.subjects
                      ? "Loading subjects..."
                      : "Choose Subject"}
                </option>

                {subjects.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Series */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Layers size={17} className="text-violet-600" />
                3. Select Test Series
              </label>

              <select
                value={selectedSeries}
                disabled={!selectedSubject || loading.structure}
                onChange={(e) => setSelectedSeries(e.target.value)}
                className={selectClass}
              >
                <option value="">
                  {!selectedSubject
                    ? "Choose subject first"
                    : loading.structure
                      ? "Loading test series..."
                      : "All Test Series"}
                </option>

                {seriesList.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Chapter */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <FileText size={17} className="text-violet-600" />
                4. Select Chapter
              </label>

              <select
                value={selectedChapter}
                disabled={!selectedSubject || loading.structure}
                onChange={(e) => setSelectedChapter(e.target.value)}
                className={selectClass}
              >
                <option value="">
                  {!selectedSubject
                    ? "Choose subject first"
                    : loading.structure
                      ? "Loading chapters..."
                      : "All Chapters"}
                </option>

                {chapters.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selection Summary */}
          {selectedCategory && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-gray-100 pt-5">
              <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-800">
                {selectedCategoryData?.name}
              </span>

              {selectedSubjectData && (
                <span className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-800">
                  {selectedSubjectData.name}
                </span>
              )}

              {selectedSeriesData && (
                <span className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-800">
                  {selectedSeriesData.name}
                </span>
              )}

              {selectedChapterData && (
                <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-800">
                  {selectedChapterData.name}
                </span>
              )}
            </div>
          )}
        </section>

        {/* Test Filters */}
        {selectedSubject && (
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">
                Find Your Test
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Search tests or narrow the results using the filters.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="relative md:col-span-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tests..."
                  className={`${selectClass} pl-10`}
                />
              </div>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className={selectClass}
              >
                <option value="">All Difficulty Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select
                value={accessType}
                onChange={(e) => setAccessType(e.target.value)}
                className={selectClass}
              >
                <option value="">Free and Paid Tests</option>
                <option value="free">Free Tests</option>
                <option value="paid">Paid Tests</option>
              </select>
            </div>
          </section>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Tests */}
        {selectedSubject && (
          <section>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                  Available Tests
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Published tests for your selected examination.
                </p>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-violet-300 hover:text-violet-700"
              >
                <RefreshCw size={16} />
                Reset
              </button>
            </div>

            {loading.tests ? (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-3xl border border-gray-100 bg-white">
                <LoaderCircle
                  size={34}
                  className="animate-spin text-violet-600"
                />
                <p className="mt-3 text-sm font-medium text-gray-500">
                  Loading available tests...
                </p>
              </div>
            ) : tests.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <BookOpen size={30} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  No Tests Found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  There are currently no published tests matching your
                  selection. Please try another chapter or test series.
                </p>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm font-medium text-gray-500">
                  {tests.length} test{tests.length !== 1 ? "s" : ""} found
                </p>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {tests.map((test) => (
                    <article
                      key={test._id}
                      className="flex flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                          <FileText size={23} />
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            test.accessType === "paid"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {test.accessType === "paid"
                            ? "Paid Test"
                            : "Free Test"}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-gray-900">
                        {test.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                        {test.description ||
                          "Practice and improve your exam preparation."}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                          {test.difficulty || "General"}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                          <Clock size={13} />
                          {test.duration} min
                        </span>

                        <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                          {test.questions?.length || 0} Questions
                        </span>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                        <div>
                          <p className="text-xs text-gray-400">Test price</p>
                          <p className="mt-1 flex items-center gap-1 font-bold text-gray-900">
                            {test.accessType === "paid" ? (
                              <>
                                <IndianRupee size={15} />
                                {test.price}
                              </>
                            ) : (
                              "Free"
                            )}
                          </p>
                        </div>

                        <Link
                          to={`/student/tests/${test._id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-violet-800"
                        >
                          Start Test
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* Initial State */}
        {!selectedCategory && !loading.categories && (
          <section className="rounded-3xl border border-violet-100 bg-violet-50/50 px-5 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-sm">
              <GraduationCap size={28} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-gray-900">
              Start Your Preparation
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
              Select your class or examination above to explore available
              subjects, test series, chapters and practice tests.
            </p>
          </section>
        )}
      </main>
    </div>
  );
};

export default PublicTestBrowser;
