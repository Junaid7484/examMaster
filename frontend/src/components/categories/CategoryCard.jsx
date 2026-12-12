import { Link } from "react-router-dom";
import { BookOpen, ArrowUpRight, GraduationCap } from "lucide-react";

const CategoryCard = ({ category, index = 0 }) => {
  const colorStyles = [
    "from-violet-500 to-purple-700",
    "from-blue-500 to-indigo-700",
    "from-emerald-500 to-teal-700",
    "from-orange-500 to-rose-600",
    "from-pink-500 to-fuchsia-700",
    "from-cyan-500 to-blue-700",
  ];

  const gradient = colorStyles[index % colorStyles.length];

  const categoryId = category?._id || category?.id;

  const exploreLink = categoryId
    ? `/tests/browse?category=${encodeURIComponent(categoryId)}`
    : "/tests/browse";

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div
        className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}
      >
        <GraduationCap size={28} />
      </div>

      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-violet-600">
          Category {index + 1}
        </span>

        <BookOpen
          size={20}
          className="text-gray-300 transition-colors group-hover:text-violet-600"
        />
      </div>

      <h3 className="mb-2 text-xl font-bold text-gray-900">
        {category?.name || "Exam Category"}
      </h3>

      <p className="mb-5 min-h-12 text-sm leading-6 text-gray-500">
        {category?.description ||
          "Explore subjects, test series, chapters, and practice tests."}
      </p>

      <div className="mb-5 flex items-center gap-2 text-sm text-gray-500">
        <BookOpen size={16} className="text-violet-600" />
        <span>{category?.tests ?? 0} Tests Available</span>
      </div>

      <Link
        to={exploreLink}
        className="inline-flex items-center gap-2 font-semibold text-violet-600 transition-all hover:gap-3 hover:text-violet-800"
      >
        Explore Tests
        <ArrowUpRight size={18} />
      </Link>
    </article>
  );
};

export default CategoryCard;
