import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  GraduationCap,
  Sparkles,
  Trophy,
  BookOpen,
  Target,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const CallToAction = () => {
  const [totalStudents, setTotalStudents] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      setStatsError(false);

      const response = await api.get("/tests/public/overview");
      const statistics = response.data?.data?.statistics;

      const count = Number(statistics?.totalStudents);

      if (
        statistics?.totalStudents !== undefined &&
        Number.isFinite(count) &&
        count >= 0
      ) {
        setTotalStudents(count);
      } else {
        setStatsError(true);
      }
    } catch (error) {
      console.error("CTA statistics fetch error:", error);
      setStatsError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const formatStudents = (count) =>
    new Intl.NumberFormat("en-IN").format(count);

  return (
    <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-violet-800 to-purple-950 px-6 py-14 shadow-2xl shadow-violet-200 sm:px-12 sm:py-20 lg:px-20">
        {/* Decorative Background */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-purple-400/20 blur-3xl" />

        <div className="pointer-events-none absolute right-20 top-10 hidden text-white/10 sm:block">
          <GraduationCap size={150} />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-bold tracking-wider text-violet-100 backdrop-blur-sm">
            <Sparkles size={16} />
            YOUR FUTURE STARTS TODAY
          </div>

          {/* Live Student Count */}
          {loading ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-violet-100">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Loading student community...
            </div>
          ) : totalStudents !== null && !statsError ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-violet-100">
              <GraduationCap size={16} className="text-violet-200" />
              Join {formatStudents(totalStudents)}+ registered students
            </div>
          ) : null}

          {/* Heading */}
          <h2 className="mt-7 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Ready to Take Your
            <span className="block text-violet-200">Performance Higher?</span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-violet-100 sm:text-base">
            Join ExamMaster and start your journey towards better results.
            Practice smarter, challenge yourself and turn your goals into
            achievements.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-8 py-4 text-sm font-extrabold text-violet-800 shadow-xl transition hover:-translate-y-1 hover:bg-violet-50"
            >
              Create Free Account
              <ArrowRight size={19} />
            </Link>

            <Link
              to="/tests"
              className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/30 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/20"
            >
              Explore Tests
              <BookOpen size={18} />
            </Link>
          </div>

          {/* Benefits */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-5 border-t border-white/15 pt-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-100">
              <Target size={17} className="text-violet-200" />
              Practice at Your Pace
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-violet-100">
              <Trophy size={17} className="text-amber-300" />
              Compete and Improve
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-violet-100">
              <GraduationCap size={18} className="text-violet-200" />
              Learn Every Day
            </div>
          </div>

          {/* Retry Statistics */}
          {statsError && (
            <button
              type="button"
              onClick={fetchOverview}
              disabled={loading}
              className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-violet-200 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Refresh student statistics
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default CallToAction;
