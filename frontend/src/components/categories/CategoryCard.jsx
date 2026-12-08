import { Link } from "react-router-dom";
import { BookOpen, ArrowUpRight, GraduationCap } from "lucide-react";

const CategoryCard = ({ category, index }) => {
  const colorStyles = [
    "from-violet-500 to-purple-700",
    "from-blue-500 to-indigo-700",
    "from-emerald-500 to-teal-700",
    "from-orange-500 to-rose-600",
    "from-pink-500 to-fuchsia-700",
    "from-cyan-500 to-blue-700",
  ];

  const gradient = colorStyles[index % colorStyles.length];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-xl">
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${gradient} p-6 text-white`}
      >
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-[18px] border-white/10" />

        <div className="relative flex items-center justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCap size={29} />
          </div>

          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            Category {index + 1}
          </span>
        </div>

        <h3 className="relative mt-7 text-2xl font-extrabold">
          {category.name}
        </h3>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="min-h-14 text-sm leading-7 text-slate-600">
          {category.description ||
            "Explore practice tests and improve your knowledge in this subject."}
        </p>

        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-5 text-sm text-slate-500">
          <BookOpen size={17} className="text-purple-600" />
          <span>{category.tests ?? 0} Tests Available</span>
        </div>

        <Link
          to="/tests"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-purple-50 px-5 py-3 font-bold text-purple-700 transition hover:bg-purple-600 hover:text-white"
        >
          Explore Tests
          <ArrowUpRight size={18} />
        </Link>
      </div>
    </article>
  );
};

export default CategoryCard;
