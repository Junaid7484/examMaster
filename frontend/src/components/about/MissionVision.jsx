import { Target, Lightbulb } from "lucide-react";

const MissionVision = () => {
  return (
    <section className="px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2">
        {/* Mission */}
        <div className="rounded-3xl border border-purple-100 bg-purple-50 p-8 sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white">
            <Target size={28} />
          </div>

          <h2 className="mt-7 text-2xl font-extrabold text-slate-900">
            Our Mission
          </h2>

          <p className="mt-4 leading-8 text-slate-600">
            Our mission is to make online examination and self-assessment
            accessible and useful for students. We aim to provide a convenient
            platform where learners can practice regularly, understand their
            performance, and improve their skills.
          </p>
        </div>

        {/* Vision */}
        <div className="rounded-3xl border border-indigo-100 bg-indigo-50 p-8 sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <Lightbulb size={28} />
          </div>

          <h2 className="mt-7 text-2xl font-extrabold text-slate-900">
            Our Vision
          </h2>

          <p className="mt-4 leading-8 text-slate-600">
            We envision a learning environment where students can continuously
            develop their knowledge, measure their progress, and approach
            examinations with greater confidence.
          </p>
        </div>
      </div>
    </section>
  );
};

export default MissionVision;
