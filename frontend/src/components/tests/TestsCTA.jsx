import { Link } from "react-router-dom";
import { Trophy, ArrowRight } from "lucide-react";

const TestsCTA = () => {
  return (
    <section className="px-5 pb-20 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 rounded-3xl bg-gradient-to-r from-purple-700 to-indigo-800 px-7 py-12 text-center text-white sm:px-12 lg:flex-row lg:text-left">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-purple-100">
            <Trophy size={17} />
            Your next achievement starts here
          </div>

          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Ready to Challenge Yourself?
          </h2>

          <p className="mt-3 max-w-xl leading-7 text-purple-100">
            Create your free account and begin your learning journey with
            ExamMaster.
          </p>
        </div>

        <Link
          to="/register"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-purple-800 transition hover:bg-purple-50"
        >
          Join for Free
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
};

export default TestsCTA;
