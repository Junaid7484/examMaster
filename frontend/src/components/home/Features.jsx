import {
  ChartNoAxesCombined,
  Brain,
  FileText,
  Trophy,
  CalendarCheck,
  Award,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: ChartNoAxesCombined,
    title: "Performance Analytics",
    description:
      "Understand your strengths and weaknesses with detailed performance insights and progress tracking.",
    color: "bg-violet-100 text-violet-700",
  },
  {
    icon: Brain,
    title: "Smart Recommendations",
    description:
      "Discover topics that need attention and get personalized learning recommendations.",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: FileText,
    title: "PDF Scorecards",
    description:
      "Keep a record of your examination results with downloadable and shareable scorecards.",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: Trophy,
    title: "Live Competitions",
    description:
      "Challenge other students, compete in examinations and improve your ranking.",
    color: "bg-amber-100 text-amber-700",
  },
  {
    icon: CalendarCheck,
    title: "Daily Challenges",
    description:
      "Practice regularly with daily questions and build a stronger learning routine.",
    color: "bg-pink-100 text-pink-700",
  },
  {
    icon: Award,
    title: "Achievement Certificates",
    description:
      "Celebrate your hard work and showcase your achievements with certificates.",
    color: "bg-indigo-100 text-indigo-700",
  },
];

const Features = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-violet-50/70 to-white py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-bold tracking-wider text-violet-700 shadow-sm">
            <Sparkles size={16} />
            WHY CHOOSE EXAMMASTER
          </div>

          <h2 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Everything You Need to
            <span className="block text-violet-700">Achieve More</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-slate-500 sm:text-base">
            More than just online tests. ExamMaster brings practice, performance
            tracking and competition together in one place.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 ${feature.color}`}
                  >
                    <Icon size={28} />
                  </div>

                  <span className="text-sm font-extrabold text-slate-200">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-extrabold text-slate-900 transition group-hover:text-violet-700">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs font-bold text-violet-700">
                  Learn and improve
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom message */}
        <div className="mt-14 rounded-3xl bg-gradient-to-r from-violet-700 to-purple-800 px-6 py-9 text-center text-white shadow-xl shadow-violet-200 sm:px-10">
          <Sparkles className="mx-auto mb-4 text-violet-200" size={28} />

          <h3 className="text-2xl font-extrabold sm:text-3xl">
            Your Success Starts With Practice
          </h3>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-violet-100">
            Take the next step towards your goals. Start learning, practice
            consistently and track your progress.
          </p>

          <Link
            to="/tests"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-violet-700 transition hover:-translate-y-1 hover:bg-violet-50"
          >
            Explore Tests
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Features;
