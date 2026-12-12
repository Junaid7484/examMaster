import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Trophy,
  BookOpen,
  Target,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Users,
  FileQuestion,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../services/api";

const Hero = () => {
  const [statistics, setStatistics] = useState({
    totalStudents: 0,
    totalTests: 0,
    totalQuestions: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch real platform statistics from backend
  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await api.get("/tests/public/overview");

      const data = response.data?.data?.statistics;

      if (!data) {
        throw new Error("Invalid homepage statistics response.");
      }

      setStatistics({
        totalStudents: Number(data.totalStudents) || 0,
        totalTests: Number(data.totalTests) || 0,
        totalQuestions: Number(data.totalQuestions) || 0,
      });
    } catch (err) {
      console.error("Homepage Statistics Error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  const formatNumber = (value) => new Intl.NumberFormat("en-IN").format(value);

  const platformStats = [
    {
      icon: Users,
      value: statistics.totalStudents,
      label: "Registered Students",
    },
    {
      icon: BookOpen,
      value: statistics.totalTests,
      label: "Published Tests",
    },
    {
      icon: FileQuestion,
      value: statistics.totalQuestions,
      label: "Total Questions",
    },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-violet-50 via-white to-purple-100">
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-24">
        {/* Hero Content */}
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-violet-700 shadow-sm">
            <GraduationCap size={17} />
            YOUR JOURNEY TO EXCELLENCE STARTS HERE
          </div>

          <h1 className="text-4xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl lg:text-[3.8rem] xl:text-7xl">
            Prepare Smarter.
            <br />
            Perform{" "}
            <span className="bg-gradient-to-r from-violet-600 to-purple-800 bg-clip-text text-transparent">
              Better.
            </span>
            <br />
            Achieve More.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            Practice, compete and improve with ExamMaster. Explore published
            tests, challenge yourself and track your performance in one place.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/tests"
              className="inline-flex items-center gap-3 rounded-xl bg-violet-700 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-violet-200 transition hover:-translate-y-1 hover:bg-violet-800"
            >
              Explore Tests
              <ArrowRight size={19} />
            </Link>

            <Link
              to="/register"
              className="rounded-xl border border-violet-200 bg-white px-7 py-4 text-sm font-bold text-violet-700 transition hover:-translate-y-1 hover:border-violet-400 hover:bg-violet-50"
            >
              Join for Free
            </Link>
          </div>

          {/* Platform Trust Message */}
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-white bg-violet-100 text-violet-700 shadow-sm">
              <GraduationCap size={21} />
            </div>

            <div>
              <div className="flex items-center gap-1 text-amber-500">
                <Trophy size={15} />
                <span className="text-sm font-bold text-slate-800">
                  Learn. Practice. Achieve.
                </span>
              </div>

              <p className="mt-1 text-xs font-medium text-slate-500">
                Built for ambitious learners
              </p>
            </div>
          </div>
        </div>

        {/* Live Platform Statistics */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-5 rounded-full bg-violet-300/30 blur-3xl" />

          <div className="relative rounded-3xl border border-violet-100 bg-white p-5 shadow-2xl shadow-violet-200/60 sm:p-8">
            {/* Card Header */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-lg font-extrabold text-slate-900">
                  ExamMaster Overview
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Real platform statistics
                </p>
              </div>

              <span className="flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Live Data
              </span>
            </div>

            {/* Main Statistics */}
            <div className="mt-9 rounded-2xl bg-gradient-to-br from-violet-700 to-purple-800 p-6 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-violet-200">
                    Total Learning Questions
                  </p>

                  <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
                    {loading
                      ? "..."
                      : error
                        ? "--"
                        : formatNumber(statistics.totalQuestions)}
                  </h2>

                  <p className="mt-2 text-xs text-violet-200">
                    Questions available in published tests
                  </p>
                </div>

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <Target size={34} className="text-violet-100" />
                </div>
              </div>

              {error && (
                <button
                  onClick={fetchStatistics}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  <RefreshCw size={14} />
                  Retry loading data
                </button>
              )}
            </div>

            {/* Statistics Grid */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {platformStats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-violet-50 px-2 py-5 text-center transition hover:bg-violet-100"
                  >
                    <Icon className="mx-auto text-violet-700" size={23} />

                    <p className="mt-3 text-xl font-extrabold text-slate-900">
                      {loading
                        ? "..."
                        : error
                          ? "--"
                          : formatNumber(item.value)}
                    </p>

                    <p className="mt-1 text-[10px] font-medium leading-4 text-slate-500 sm:text-xs">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Footer Message */}
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-violet-50 to-purple-50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-500 shadow-sm">
                <Trophy size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Your learning journey starts here!
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Practice regularly and achieve your goals.
                </p>
              </div>

              <Sparkles
                className="ml-auto shrink-0 text-violet-500"
                size={20}
              />
            </div>

            {error && (
              <p className="mt-4 text-center text-xs text-red-500">
                Unable to connect to the platform statistics service.
              </p>
            )}
          </div>

          {/* Floating Badge */}
          <div className="absolute -right-3 -top-5 hidden items-center gap-3 rounded-2xl border border-violet-100 bg-white p-4 shadow-xl sm:flex">
            <div className="rounded-xl bg-amber-50 p-2 text-amber-500">
              <TrendingUp size={22} />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-800">Keep Improving</p>

              <p className="mt-1 text-xs font-semibold text-green-600">
                Every Test Matters
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
