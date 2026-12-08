import { BookOpen, Target, Trophy, Lightbulb } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Quality Practice Tests",
    description:
      "Practice with structured tests designed to help students strengthen their knowledge.",
  },
  {
    icon: Target,
    title: "Track Your Progress",
    description:
      "Understand your performance and identify areas where you can improve.",
  },
  {
    icon: Trophy,
    title: "Compete and Achieve",
    description:
      "Take on challenges, compare scores, and celebrate your achievements.",
  },
  {
    icon: Lightbulb,
    title: "Learn Smarter",
    description:
      "Use performance insights and explanations to make your preparation more effective.",
  },
];

const AboutFeatures = () => {
  return (
    <section className="px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-purple-600">
            What We Offer
          </span>

          <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            A Better Way to Prepare
          </h2>

          <p className="mt-4 leading-7 text-slate-600">
            Explore tools and features designed to support your learning and
            examination preparation.
          </p>
        </div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-purple-200 hover:shadow-lg"
              >
                <div className="flex h-13 w-13 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                  <Icon size={25} />
                </div>

                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AboutFeatures;
