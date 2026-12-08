import { useState } from "react";
import {
  Send,
  Bell,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Users,
  UserRound,
} from "lucide-react";

const initialForm = {
  title: "",
  message: "",
  type: "announcement",
  link: "",
  studentId: "",
};

const NotificationForm = ({ onSubmit, submitting = false }) => {
  const [form, setForm] = useState(initialForm);
  const [recipient, setRecipient] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleRecipientChange = (event) => {
    setRecipient(event.target.value);

    setForm((previous) => ({
      ...previous,
      studentId: "",
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!form.title.trim() || !form.message.trim()) {
      setError("Please enter both a title and message.");
      return;
    }

    if (form.title.trim().length > 150) {
      setError("Title cannot exceed 150 characters.");
      return;
    }

    if (form.message.trim().length > 1000) {
      setError("Message cannot exceed 1000 characters.");
      return;
    }

    if (recipient === "individual" && !form.studentId.trim()) {
      setError("Please enter the student's MongoDB ID.");
      return;
    }

    if (
      recipient === "individual" &&
      !/^[a-f\d]{24}$/i.test(form.studentId.trim())
    ) {
      setError("Please enter a valid 24-character MongoDB ID.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        message: form.message.trim(),
        type: form.type,
        link: form.link.trim(),
        ...(recipient === "individual"
          ? { studentId: form.studentId.trim() }
          : {}),
      };

      await onSubmit(payload);

      setForm(initialForm);
      setRecipient("all");
      setSuccess("Notification sent successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to send notification.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
        <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
          <Bell size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Compose Notification
          </h2>
          <p className="text-sm text-gray-500">
            Send an announcement or personal update.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Notification Title
        </label>

        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={150}
          placeholder="e.g. New Mock Test Available"
          required
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {form.title.length}/150
        </p>
      </div>

      {/* Message */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Message
        </label>

        <textarea
          name="message"
          value={form.message}
          onChange={handleChange}
          maxLength={1000}
          rows={5}
          placeholder="Write your notification message..."
          required
          className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {form.message.length}/1000
        </p>
      </div>

      {/* Type and Recipient */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Notification Type
          </label>

          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
          >
            <option value="announcement">Announcement</option>
            <option value="test">Test</option>
            <option value="result">Result</option>
            <option value="challenge">Daily Challenge</option>
            <option value="competition">Competition</option>
            <option value="certificate">Certificate</option>
            <option value="system">System</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Recipient
          </label>

          <select
            value={recipient}
            onChange={handleRecipientChange}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
          >
            <option value="all">All Students</option>
            <option value="individual">One Student</option>
          </select>
        </div>
      </div>

      {/* Recipient information */}
      <div
        className={`rounded-xl border p-4 ${
          recipient === "all"
            ? "border-blue-100 bg-blue-50"
            : "border-violet-100 bg-violet-50"
        }`}
      >
        <div className="flex items-center gap-2">
          {recipient === "all" ? (
            <Users size={19} className="text-blue-700" />
          ) : (
            <UserRound size={19} className="text-violet-700" />
          )}

          <p className="text-sm font-bold text-gray-800">
            {recipient === "all"
              ? "Sending to all students"
              : "Sending to one student"}
          </p>
        </div>

        {recipient === "individual" && (
          <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Student MongoDB ID
            </label>

            <input
              type="text"
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              placeholder="Enter the student's 24-character ID"
              required
              maxLength={24}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />

            <p className="mt-2 text-xs text-gray-500">
              Copy the student's _id from your MongoDB students collection.
            </p>
          </div>
        )}

        {recipient === "all" && (
          <p className="mt-1 text-xs text-gray-600">
            This notification will be visible to every student.
          </p>
        )}
      </div>

      {/* Destination Link */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Destination Link (optional)
        </label>

        <input
          type="text"
          name="link"
          value={form.link}
          onChange={handleChange}
          placeholder="/tests or /student/dashboard"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <LoaderCircle size={18} className="animate-spin" />
        ) : (
          <Send size={18} />
        )}

        {submitting ? "Sending..." : "Send Notification"}
      </button>
    </form>
  );
};

export default NotificationForm;
