import {
  ArrowRight,
  Trophy,
  BookOpen,
  Target,
  GraduationCap,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  const progressStats = [
    { icon: BookOpen, value: "24", label: "Tests taken" },
    { icon: Target, value: "92%", label: "Accuracy" },
    { icon: Trophy, value: "#12", label: "Your rank" },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-violet-50 via-white to-purple-100">
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-24">
        {/* Hero content */}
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
            Practice, compete and improve with ExamMaster. Discover thousands of
            questions, challenge yourself and track your performance in one
            place.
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

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-3">
              {["J", "A", "P", "R"].map((letter, index) => (
                <div
                  key={index}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-white bg-violet-100 font-bold text-violet-800 shadow-sm"
                >
                  {letter}
                </div>
              ))}
            </div>

            <div>
              <div className="text-lg tracking-wider text-amber-500">★★★★★</div>
              <p className="text-xs font-medium text-slate-500">
                Built for ambitious learners
              </p>
            </div>
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-5 rounded-full bg-violet-300/30 blur-3xl" />

          <div className="relative rounded-3xl border border-violet-100 bg-white p-5 shadow-2xl shadow-violet-200/60 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-lg font-extrabold text-slate-900">
                  Your Progress
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Sample dashboard preview
                </p>
              </div>

              <span className="rounded-xl bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                This Week
              </span>
            </div>

            <div className="mt-9 flex flex-col items-center justify-between gap-7 sm:flex-row">
              <div className="text-center sm:text-left">
                <p className="text-sm font-medium text-slate-500">
                  Average Score
                </p>

                <h2 className="mt-2 text-5xl font-extrabold tracking-tight text-slate-900">
                  87.5%
                </h2>

                <p className="mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-green-600 sm:justify-start">
                  <TrendingUp size={14} />
                  Sample performance indicator
                </p>
              </div>

              <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(#7c3aed_0deg_313deg,#ede9fe_313deg_360deg)] p-3">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                  <span className="text-2xl font-extrabold text-violet-700">
                    87%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-9 grid grid-cols-3 gap-3">
              {progressStats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-violet-50 px-2 py-4 text-center transition hover:bg-violet-100"
                  >
                    <Icon className="mx-auto text-violet-700" size={21} />

                    <p className="mt-2 text-xl font-extrabold text-slate-900">
                      {item.value}
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-violet-50 to-purple-50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-500 shadow-sm">
                <Trophy size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Achievement unlocked!
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Keep learning and reach your goals.
                </p>
              </div>

              <Sparkles
                className="ml-auto shrink-0 text-violet-500"
                size={20}
              />
            </div>
          </div>

          {/* Floating badge */}
          <div className="absolute -right-3 -top-5 hidden items-center gap-3 rounded-2xl border border-violet-100 bg-white p-4 shadow-xl sm:flex">
            <div className="rounded-xl bg-amber-50 p-2 text-amber-500">
              <Trophy size={22} />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-800">Top Performer</p>
              <p className="mt-1 text-xs font-semibold text-green-600">
                This Week
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
