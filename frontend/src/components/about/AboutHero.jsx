import { Link } from "react-router-dom";
import { GraduationCap, ArrowRight } from "lucide-react";

const AboutHero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-purple-950 via-purple-800 to-indigo-900 px-5 py-24 text-white sm:px-8 lg:py-32">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-purple-400/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-purple-100">
          <GraduationCap size={18} />
          About ExamMaster
        </span>

        <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
          Making Learning
          <span className="block text-purple-300">Smarter and Better</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-purple-100 sm:text-lg">
          ExamMaster is an online learning and examination platform designed to
          help students practice, evaluate their knowledge, and move closer to
          their academic goals.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/tests"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-purple-800 transition hover:bg-purple-50"
          >
            Explore Tests
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-xl border border-white/40 px-7 py-3.5 font-bold text-white transition hover:bg-white/10"
          >
            Join ExamMaster
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AboutHero;
