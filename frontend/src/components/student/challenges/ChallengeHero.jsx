import { CalendarDays, Flame, Trophy } from "lucide-react";

const ChallengeHero = ({ challenge }) => {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-700 p-6 text-white shadow-xl shadow-violet-200 sm:p-10">
      <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/10" />

      <div className="relative z-10 max-w-2xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium">
          <Flame size={16} className="text-amber-300" />
          Daily Challenge
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Test Your Knowledge Every Day!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-violet-100 sm:text-base">
          Take on a new challenge, improve your skills, and build your learning
          streak with ExamMaster.
        </p>

        {challenge && (
          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
              <CalendarDays size={18} />
              <div>
                <p className="text-xs text-violet-200">Today's Challenge</p>
                <p className="text-sm font-semibold">{challenge.category}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
              <Trophy size={18} />
              <div>
                <p className="text-xs text-violet-200">Difficulty</p>
                <p className="text-sm font-semibold">{challenge.difficulty}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ChallengeHero;
