import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import api from "../../services/api";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setSubmitted(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSubmitted(false);
    setError("");

    try {
      await api.post("/contact", formData);

      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact-form" className="bg-violet-50/60 px-4 py-16">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
        <div className="flex flex-col justify-center">
          <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
            Send Us a Message
          </span>

          <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Let's start a conversation
          </h2>

          <p className="mt-5 max-w-lg leading-8 text-gray-600">
            Your feedback matters to us. Fill out the form and let us know how
            we can help you with your learning journey.
          </p>

          <div className="mt-8 rounded-2xl bg-gradient-to-br from-violet-800 to-purple-600 p-7 text-white">
            <h3 className="text-xl font-bold">Your learning matters.</h3>

            <p className="mt-3 leading-7 text-violet-100">
              ExamMaster is built to help students practice, improve, compete
              and achieve their academic goals.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
          {submitted && (
            <div className="mb-6 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
              <CheckCircle2 className="shrink-0" size={22} />
              <div>
                <p className="font-bold">Message sent successfully!</p>
                <p className="mt-1 text-sm">
                  Thank you for contacting ExamMaster. Your message has been
                  delivered to our admin team.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
              <AlertCircle className="shrink-0" size={22} />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                minLength={2}
                maxLength={60}
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                maxLength={254}
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="What is your message about?"
                minLength={3}
                maxLength={150}
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Your Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={5}
                minLength={10}
                maxLength={5000}
                required
                disabled={loading}
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-gray-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  Submit Message
                  <Send size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
