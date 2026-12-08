import { Link } from "react-router-dom";
import { Target, CheckCircle, GraduationCap, ArrowRight } from "lucide-react";

const WhyChooseUs = () => {
  const benefits = [
    "Practice at your own pace",
    "Explore tests across different subjects",
    "Monitor your learning progress",
    "Challenge yourself with daily activities",
    "Work towards your academic goals",
  ];

  return (
    <section className="bg-slate-50 px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div>
          <span className="text-sm font-bold uppercase tracking-widest text-purple-600">
            Why Choose Us
          </span>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
            Everything You Need to Prepare Better
          </h2>

          <p className="mt-5 leading-8 text-slate-600">
            Effective preparation requires regular practice and a clear
            understanding of your strengths and weaknesses. ExamMaster brings
            useful learning and assessment features together in one platform.
          </p>

          <div className="mt-8 space-y-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-3">
                <CheckCircle size={21} className="shrink-0 text-purple-600" />
                <span className="text-sm font-medium text-slate-700 sm:text-base">
                  {benefit}
                </span>
              </div>
            ))}
          </div>

          <Link
            to="/register"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3.5 font-bold text-white transition hover:bg-purple-700"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-purple-200/60 blur-2xl" />

          <div className="relative rounded-3xl bg-gradient-to-br from-purple-700 to-indigo-900 p-8 text-white shadow-xl sm:p-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <GraduationCap size={36} />
            </div>

            <h3 className="mt-8 text-3xl font-extrabold">
              Your Learning Journey Starts Here
            </h3>

            <p className="mt-5 leading-8 text-purple-100">
              Set your goals, practice consistently, learn from your
              performance, and keep moving forward.
            </p>

            <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-5">
              <p className="text-sm font-medium text-purple-200">
                The ExamMaster approach
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold">
                <span className="rounded-lg bg-white/15 px-3 py-2">Learn</span>
                <ArrowRight size={16} />
                <span className="rounded-lg bg-white/15 px-3 py-2">
                  Practice
                </span>
                <ArrowRight size={16} />
                <span className="rounded-lg bg-white/15 px-3 py-2">
                  Improve
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
