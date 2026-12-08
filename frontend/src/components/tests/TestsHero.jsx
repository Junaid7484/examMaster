import { BookOpen, Search, Trophy } from "lucide-react";

const TestsHero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-purple-950 via-purple-800 to-indigo-900 px-5 py-20 text-white sm:px-8 lg:py-28">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-purple-400/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-purple-100">
          <BookOpen size={17} />
          Explore Our Test Library
        </div>

        <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
          Find Your Next
          <span className="block text-purple-300">Learning Challenge</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-purple-100 sm:text-lg">
          Explore practice tests, improve your knowledge, evaluate your
          preparation, and take another step towards your goals.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-6 text-sm font-medium text-purple-100">
          <div className="flex items-center gap-2">
            <Search size={18} />
            Find suitable tests
          </div>

          <div className="flex items-center gap-2">
            <BookOpen size={18} />
            Practice anytime
          </div>

          <div className="flex items-center gap-2">
            <Trophy size={18} />
            Improve your score
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestsHero;
