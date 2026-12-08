import { Trophy, Sparkles, Award, Medal, Target } from "lucide-react";

const LeaderboardHero = () => {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-violet-950 via-violet-900 to-purple-700 px-4 py-20 text-white sm:py-24">
      {/* Background decorations */}
      <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-purple-400/20 blur-3xl" />
      <div className="absolute -bottom-28 -left-20 -z-10 h-80 w-80 rounded-full bg-violet-300/20 blur-3xl" />
      <div className="absolute left-1/2 top-0 -z-10 h-full w-px bg-white/5" />

      <div className="relative mx-auto max-w-5xl text-center">
        {/* Main icon */}
        <div className="relative mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-2xl shadow-violet-950/30 backdrop-blur-sm">
          <Trophy size={40} className="text-yellow-300" />

          <span className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full bg-yellow-400 text-violet-950 shadow-lg">
            <Sparkles size={18} />
          </span>
        </div>

        {/* Eyebrow */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-100 shadow-sm backdrop-blur-sm sm:text-sm">
          <Award size={16} className="text-yellow-300" />
          Excellence deserves recognition
        </div>

        {/* Heading */}
        <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          ExamMaster
          <span className="mt-2 block bg-gradient-to-r from-yellow-200 via-white to-purple-200 bg-clip-text text-transparent">
            Leaderboard
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-violet-100 sm:text-lg">
          Discover top-performing students, celebrate achievements, and get
          inspired to reach your next academic milestone. Every test is a chance
          to climb higher.
        </p>

        {/* Feature highlights */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm">
            <Trophy size={16} className="text-yellow-300" />
            Top Performers
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm">
            <Medal size={16} className="text-purple-200" />
            Student Rankings
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm">
            <Target size={16} className="text-green-300" />
            Track Excellence
          </div>
        </div>

        {/* Bottom accent */}
        <div className="mx-auto mt-12 h-1 w-24 rounded-full bg-gradient-to-r from-yellow-300 via-white to-purple-300" />
      </div>
    </section>
  );
};

export default LeaderboardHero;
