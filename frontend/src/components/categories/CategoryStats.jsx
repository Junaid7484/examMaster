import { BookOpen, Layers3, GraduationCap } from "lucide-react";

const CategoryStats = ({ categories }) => {
  const totalCategories = categories.length;

  const totalTests = categories.reduce((total, category) => {
    const count = Number(category.tests);
    return total + (Number.isFinite(count) ? count : 0);
  }, 0);

  const stats = [
    {
      label: "Learning Categories",
      value: totalCategories,
      icon: Layers3,
    },
    {
      label: "Listed Tests",
      value: totalTests,
      icon: BookOpen,
    },
    {
      label: "For Every Learner",
      value: "All Levels",
      icon: GraduationCap,
    },
  ];

  return (
    <section className="relative z-10 px-5 sm:px-8">
      <div className="mx-auto -mt-8 grid max-w-7xl gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-lg shadow-purple-100/40"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Icon size={24} />
              </div>

              <div>
                <p className="text-2xl font-extrabold text-slate-900">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryStats;
