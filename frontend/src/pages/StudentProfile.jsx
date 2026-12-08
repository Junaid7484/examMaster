import { useEffect, useMemo, useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  CalendarDays,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  GraduationCap,
  Edit3,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const StudentProfile = () => {
  const { student, updateProfile } = useAuth();

  const [name, setName] = useState(student?.name || "");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(student?.name || "");
  }, [student?.name]);

  const trimmedName = name.trim();
  const originalName = student?.name?.trim() || "";

  const hasChanges = trimmedName !== originalName;

  const initials = useMemo(() => {
    const parts = (student?.name || "Student")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }, [student?.name]);

  const createdAt = useMemo(() => {
    if (!student?.createdAt) return "Not available";

    const date = new Date(student.createdAt);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [student?.createdAt]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setError("Name must contain 2 to 60 characters.");
      return;
    }

    if (!hasChanges) {
      setError("No changes detected in your profile.");
      return;
    }

    try {
      setSaving(true);

      await updateProfile({ name: trimmedName });

      setName(trimmedName);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update your profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleNameChange = (value) => {
    setName(value);
    setSuccess("");
    setError("");
  };

  return (
    <div className="w-full space-y-7">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and account details.
          </p>
        </div>
      </div>

      {/* Profile Banner */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-violet-800 via-violet-700 to-indigo-700 p-6 text-white shadow-xl shadow-violet-200 sm:p-8">
        <div className="absolute -right-10 -top-16 -z-10 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-40 -z-10 h-56 w-56 rounded-full bg-white/5" />
        <div className="absolute -left-16 bottom-0 -z-10 h-40 w-40 rounded-full bg-indigo-400/10" />

        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {/* Avatar */}
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-2xl font-extrabold text-white shadow-lg backdrop-blur">
            {initials || <User size={36} />}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-violet-200">
              Welcome to your profile
            </p>

            <h2 className="mt-1 break-words text-2xl font-bold sm:text-3xl">
              {student?.name || "Student"}
            </h2>

            <p className="mt-2 break-all text-sm text-violet-100">
              {student?.email || "Email not available"}
            </p>
          </div>

          <div className="sm:ml-auto">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wide">
              <ShieldCheck size={16} />
              {student?.role || "Student"} Account
            </span>
          </div>
        </div>
      </section>

      {/* Success Message */}
      {success && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 size={20} className="shrink-0" />
          <p>{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Edit Profile */}
        <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:shadow-md lg:col-span-2 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Edit3 size={22} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Personal Information
              </h3>

              <p className="text-sm text-gray-500">
                Update your profile details.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <div>
              <label
                htmlFor="studentName"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="studentName"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby="studentNameHelp"
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <p id="studentNameHelp" className="mt-2 text-xs text-gray-400">
                Your name must contain 2 to 60 characters.
              </p>
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="studentEmail"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="studentEmail"
                  type="email"
                  value={student?.email || ""}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3.5 pl-12 pr-4 text-sm text-gray-500 outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Your registered email address cannot be changed here.
              </p>
            </div>

            {/* Save Changes */}
            <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={saving || !trimmedName || !hasChanges}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save size={19} />
                    Save Changes
                  </>
                )}
              </button>

              {!hasChanges && (
                <p className="text-xs text-gray-400">
                  Your profile is up to date.
                </p>
              )}

              {hasChanges && (
                <p className="text-xs font-medium text-violet-600">
                  You have unsaved changes.
                </p>
              )}
            </div>
          </form>
        </section>

        {/* Account Information */}
        <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:shadow-md sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <GraduationCap size={24} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Account Details
              </h3>

              <p className="text-sm text-gray-500">Your account information.</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Account Role */}
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                <ShieldCheck size={16} />
                Account Role
              </div>

              <p className="rounded-xl bg-violet-50 px-4 py-3 text-sm font-bold capitalize text-violet-800">
                {student?.role || "Student"}
              </p>
            </div>

            {/* Member Since */}
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                <CalendarDays size={16} />
                Member Since
              </div>

              <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700">
                {createdAt}
              </p>
            </div>

            {/* Security Information */}
            <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-violet-800">
                <ShieldCheck size={18} />
                Account Security
              </div>

              <p className="mt-2 text-xs leading-6 text-gray-600">
                Your profile information is protected by your ExamMaster account
                authentication.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default StudentProfile;
