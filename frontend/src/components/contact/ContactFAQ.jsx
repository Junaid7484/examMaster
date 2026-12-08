import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "How can I start taking tests?",
    answer:
      "Visit the Tests page, explore available tests and select the test you want to attempt.",
  },
  {
    question: "Are tests available for free?",
    answer:
      "ExamMaster supports both free and paid tests. Availability depends on the test.",
  },
  {
    question: "How can I track my performance?",
    answer:
      "The platform is designed to provide performance analytics, scores and progress tracking through the student dashboard.",
  },
  {
    question: "Can I participate in daily challenges?",
    answer:
      "Daily challenges are part of the ExamMaster feature plan. Their availability depends on the platform implementation.",
  },
  {
    question: "How can I report a technical problem?",
    answer:
      "Use the contact form above to describe the issue. The form is currently a frontend demo and will require backend integration to deliver messages.",
  },
];

const ContactFAQ = () => {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <HelpCircle size={28} />
          </div>

          <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
            FAQ
          </span>

          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Frequently Asked Questions
          </h2>

          <p className="mt-4 text-gray-500">
            Quick answers to common questions about ExamMaster.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group rounded-2xl border border-violet-100 bg-white p-5 shadow-sm"
            >
              <summary className="cursor-pointer list-none font-bold text-gray-900">
                <div className="flex items-center justify-between gap-4">
                  {faq.question}

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700 transition group-open:rotate-45">
                    +
                  </span>
                </div>
              </summary>

              <p className="mt-4 border-t border-gray-100 pt-4 leading-7 text-gray-600">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactFAQ;
