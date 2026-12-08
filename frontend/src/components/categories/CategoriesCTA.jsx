import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap } from "lucide-react";

const CategoriesCTA = () => {
  return (
    <section className="px-5 pb-20 sm:px-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-purple-700 to-indigo-800 px-7 py-14 text-center text-white sm:px-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
          <GraduationCap size={34} />
        </div>

        <h2 className="mt-7 text-3xl font-extrabold sm:text-4xl">
          Find Your Path to Success
        </h2>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-purple-100">
          Choose your subject, practice regularly, and keep improving with
          ExamMaster.
        </p>

        <Link
          to="/tests"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-purple-800 transition hover:bg-purple-50"
        >
          Explore All Tests
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
};

export default CategoriesCTA;
