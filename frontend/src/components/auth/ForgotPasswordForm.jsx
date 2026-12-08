import { useState } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { Link } from "react-router-dom";

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter your registered email address.");
      return;
    }

    // Password reset API will be connected later.
    setMessage(
      "Your email has been validated. Password reset service is not connected yet.",
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
        <Mail size={28} />
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Registered Email Address
        </label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setMessage("");
          }}
          placeholder="Enter your registered email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
        />
      </div>

      {message && (
        <div
          role="status"
          className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-800"
        >
          {message}
        </div>
      )}

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 font-bold text-white transition hover:bg-violet-800"
      >
        Send Reset Link
        <Send size={18} />
      </button>

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900"
      >
        <ArrowLeft size={17} />
        Back to Login
      </Link>
    </form>
  );
};

export default ForgotPasswordForm;
