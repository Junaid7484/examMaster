import { Users, BookOpen, Brain, Trophy } from "lucide-react";

const stats = [
  { label: "Potential Learners", value: "10K+", icon: Users },
  { label: "Practice Tests", value: "500+", icon: BookOpen },
  { label: "Question Bank", value: "10K+", icon: Brain },
  { label: "Learning Access", value: "24/7", icon: Trophy },
];

const Stats = () => {
  return (
    <section className="border-y border-violet-100 bg-white py-8 sm:py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 sm:px-8 lg:grid-cols-4 lg:gap-8 lg:px-10">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-violet-50 sm:gap-4 sm:p-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 sm:h-14 sm:w-14">
                <Icon size={25} />
              </div>

              <div className="min-w-0">
                <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {item.value}
                </h3>

                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  {item.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Stats;
