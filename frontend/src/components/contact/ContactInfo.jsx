import { Mail, MessageSquare, Clock, HelpCircle } from "lucide-react";

const contactDetails = [
  {
    icon: Mail,
    title: "Email Support",
    description: "Connect your official support email here.",
    color: "bg-violet-100 text-violet-700",
  },
  {
    icon: MessageSquare,
    title: "Feedback",
    description: "Share ideas and suggestions to improve ExamMaster.",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: Clock,
    title: "Support Hours",
    description: "Support availability can be configured by the administrator.",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: HelpCircle,
    title: "Help & Guidance",
    description: "Get assistance with tests, accounts and learning features.",
    color: "bg-orange-100 text-orange-700",
  },
];

const ContactInfo = () => {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
            Contact Information
          </span>

          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            How can we help?
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-gray-500">
            Whether you're facing an issue, need assistance, or want to share
            feedback, we're ready to help.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {contactDetails.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={26} />
                </div>

                <h3 className="text-xl font-bold text-gray-900">
                  {item.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ContactInfo;
