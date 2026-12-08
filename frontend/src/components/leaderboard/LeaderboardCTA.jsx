import { Link } from "react-router-dom";
import {
  ArrowRight,
  Target,
  Trophy,
  Sparkles,
  GraduationCap,
} from "lucide-react";

const LeaderboardCTA = () => {
  return (
    <section className="px-4 py-16 sm:py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-950 via-violet-800 to-purple-600 px-6 py-14 text-center text-white shadow-2xl shadow-violet-200 sm:px-12 sm:py-16">
        {/* Background decorations */}
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-purple-300/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-violet-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          {/* Icon */}
          <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-sm">
            <Target size={32} className="text-yellow-300" />

            <Sparkles
              size={17}
              className="absolute -right-2 -top-2 text-yellow-200"
            />
          </div>

          {/* Label */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-violet-100">
            <Trophy size={15} className="text-yellow-300" />
            Your journey starts here
          </div>

          {/* Heading */}
          <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            Ready to Reach the Top?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-violet-100 sm:text-lg">
            Every champion starts with a single step. Practice regularly,
            improve your performance, and work towards your place on the
            ExamMaster leaderboard.
          </p>

          {/* Button */}
          <Link
            to="/tests"
            className="group mt-9 inline-flex items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-violet-800 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-violet-50 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-white/30"
          >
            <GraduationCap size={21} />
            Explore Tests
            <ArrowRight
              size={19}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>

          <p className="mt-5 text-sm font-medium text-violet-200">
            Learn. Practice. Improve. Achieve.
          </p>
        </div>
      </div>
    </section>
  );
};

export default LeaderboardCTA;
