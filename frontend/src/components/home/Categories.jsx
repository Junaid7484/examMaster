import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { categories } from "../../data/homeData";

const Categories = () => {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24" id="categories">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-extrabold tracking-[0.2em] text-violet-700">
              EXPLORE SUBJECTS
            </p>

            <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Find Your Area of Excellence
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Explore tests across different subjects and skill levels. Discover
              your strengths and improve your knowledge.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
          >
            View All
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                to="/categories"
                key={category.name}
                className="group flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} transition duration-300 group-hover:scale-110`}
                >
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-lg font-extrabold text-slate-900 transition group-hover:text-violet-700">
                  {category.name}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                  {category.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-bold text-violet-700">
                    {category.tests}
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-slate-400 transition duration-300 group-hover:translate-x-1 group-hover:text-violet-700"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Categories;
