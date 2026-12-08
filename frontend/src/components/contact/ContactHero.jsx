import { MessageCircle, Sparkles } from "lucide-react";

const ContactHero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-violet-950 via-violet-800 to-purple-700 px-4 py-20 text-white">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-violet-300/20 blur-3xl" />

      <div className="relative mx-auto max-w-5xl text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
          <MessageCircle size={34} />
        </div>

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
          <Sparkles size={16} />
          We're here to help
        </div>

        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
          Get in Touch
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-violet-100 sm:text-lg">
          Have questions, suggestions, or need help with ExamMaster? We'd love
          to hear from you. Let's make your learning experience better together.
        </p>
      </div>
    </section>
  );
};

export default ContactHero;
