import { Clock3, FileQuestion, Target, CheckCircle2 } from "lucide-react";

const ChallengeInstructions = ({ challenge }) => {
  const instructions = [
    {
      icon: FileQuestion,
      title: "Answer every question",
      description: "Choose one option for each question.",
    },
    {
      icon: Clock3,
      title: "Complete within the time",
      description: `${challenge?.duration || 0} minutes are available.`,
    },
    {
      icon: Target,
      title: "Check your performance",
      description: "Your score will appear after submission.",
    },
  ];

  return (
    <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">
          Challenge Instructions
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Read these instructions before starting.
        </p>
      </div>

      <div className="space-y-4">
        {instructions.map((item, index) => {
          const Icon = item.icon;

          return (
            <div key={index} className="flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Icon size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
        <p>
          You can submit only once per daily challenge. Review your answers
          before submitting.
        </p>
      </div>
    </section>
  );
};

export default ChallengeInstructions;
