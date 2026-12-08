import { ArrowRight, Sparkles, Target, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const WelcomeBanner = () => {
  const { student } = useAuth();

  const firstName = student?.name?.trim()?.split(" ")[0] || "Student";

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-violet-950 via-violet-800 to-purple-600 p-7 text-white shadow-xl shadow-violet-200/50 sm:p-10">
      {/* Background decorations */}
      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-purple-300/10 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-violet-100 backdrop-blur-sm">
            <Sparkles size={15} />
            Your learning journey continues
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-violet-100 sm:text-base">
            Every test you take brings you one step closer to your goals. Keep
            practicing, track your progress, and make today count.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/tests"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-violet-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              Explore Tests
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/student/performance"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white transition hover:bg-white/20"
            >
              <Target size={18} />
              View Performance
            </Link>
          </div>
        </div>

        <div className="hidden shrink-0 lg:flex lg:items-center lg:justify-center">
          <div className="flex h-40 w-40 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/20 bg-white/10">
              <BookOpen size={54} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WelcomeBanner;
