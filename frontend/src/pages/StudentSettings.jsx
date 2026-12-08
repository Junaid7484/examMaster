import { useMemo, useState } from "react";
import {
  Settings,
  Lock,
  ShieldCheck,
  Mail,
  User,
  Eye,
  EyeOff,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  CalendarDays,
  LogOut,
  Check,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const initialPasswords = {
  currentPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};

const initialVisibility = {
  currentPassword: false,
  newPassword: false,
  confirmNewPassword: false,
};

const StudentSettings = () => {
  const { student } = useAuth();

  const [passwords, setPasswords] = useState(initialPasswords);
  const [showPasswords, setShowPasswords] = useState(initialVisibility);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const { currentPassword, newPassword, confirmNewPassword } = passwords;

  // Client-side password strength guidance only.
  const passwordStrength = useMemo(() => {
    if (!newPassword) {
      return { score: 0, label: "Not entered", color: "bg-gray-200" };
    }

    const checks = [
      newPassword.length >= 8,
      /[a-z]/.test(newPassword),
      /[A-Z]/.test(newPassword),
      /[0-9]/.test(newPassword),
      /[^A-Za-z0-9]/.test(newPassword),
    ];

    const score = checks.filter(Boolean).length;

    if (score <= 2) {
      return { score, label: "Weak", color: "bg-red-500" };
    }

    if (score <= 3) {
      return { score, label: "Fair", color: "bg-yellow-500" };
    }

    if (score === 4) {
      return { score, label: "Good", color: "bg-blue-500" };
    }

    return { score, label: "Strong", color: "bg-green-500" };
  }, [newPassword]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const resetPasswordForm = () => {
    setPasswords(initialPasswords);
    setShowPasswords(initialVisibility);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSuccess("");
    setError("");

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.patch("/auth/change-password", {
        currentPassword,
        newPassword,
        confirmNewPassword,
      });

      const data = response.data?.data || response.data;

      setSuccess(
        data.message || "Your password has been changed successfully.",
      );

      resetPasswordForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to change password. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const createdAt = (() => {
    if (!student?.createdAt) return "Not available";

    const date = new Date(student.createdAt);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  })();

  const passwordFields = [
    {
      name: "currentPassword",
      label: "Current Password",
      placeholder: "Enter your current password",
      autocomplete: "current-password",
    },
    {
      name: "newPassword",
      label: "New Password",
      placeholder: "Enter your new password",
      autocomplete: "new-password",
    },
    {
      name: "confirmNewPassword",
      label: "Confirm New Password",
      placeholder: "Confirm your new password",
      autocomplete: "new-password",
    },
  ];

  const passwordMatches =
    confirmNewPassword.length > 0 && newPassword === confirmNewPassword;

  const passwordDoesNotMatch =
    confirmNewPassword.length > 0 && newPassword !== confirmNewPassword;

  return (
    <div className="w-full space-y-7">
      {/* Heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
          <Link
            to="/student/dashboard"
            className="transition hover:text-violet-700"
          >
            Dashboard
          </Link>

          <span>/</span>

          <span className="font-medium text-violet-700">Settings</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Settings size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Account Settings
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your account security and preferences.
            </p>
          </div>
        </div>
      </div>

      {/* Security Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-800 via-violet-700 to-indigo-700 p-6 text-white shadow-xl shadow-violet-200 sm:p-8">
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
            <ShieldCheck size={34} />
          </div>

          <div>
            <h2 className="text-xl font-bold sm:text-2xl">
              Your Account, Your Security
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">
              Keep your ExamMaster account secure by using a strong, unique
              password and protecting your login credentials.
            </p>
          </div>
        </div>
      </section>

      {/* Alerts */}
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

      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Change Password */}
        <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Lock size={23} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Change Password
              </h3>

              <p className="text-sm text-gray-500">
                Update your password to protect your account.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-6">
            {passwordFields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  {field.label}
                </label>

                <div className="relative">
                  <KeyRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id={field.name}
                    name={field.name}
                    type={showPasswords[field.name] ? "text" : "password"}
                    value={passwords[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    autoComplete={field.autocomplete}
                    required
                    minLength={field.name === "currentPassword" ? undefined : 8}
                    disabled={saving}
                    aria-describedby={
                      field.name === "newPassword"
                        ? "password-strength"
                        : field.name === "confirmNewPassword"
                          ? "password-match"
                          : undefined
                    }
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-12 text-sm text-gray-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility(field.name)}
                    disabled={saving}
                    aria-label={
                      showPasswords[field.name]
                        ? `Hide ${field.label.toLowerCase()}`
                        : `Show ${field.label.toLowerCase()}`
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-violet-700 disabled:cursor-not-allowed"
                  >
                    {showPasswords[field.name] ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {/* Password Strength */}
                {field.name === "newPassword" && (
                  <div id="password-strength" className="mt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        Password strength
                      </span>

                      <span
                        className={`text-xs font-semibold ${
                          passwordStrength.score <= 2
                            ? "text-red-600"
                            : passwordStrength.score === 3
                              ? "text-yellow-600"
                              : passwordStrength.score === 4
                                ? "text-blue-600"
                                : "text-green-600"
                        }`}
                      >
                        {passwordStrength.label}
                      </span>
                    </div>

                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition ${
                            level <= passwordStrength.score
                              ? passwordStrength.color
                              : "bg-gray-200"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-xs text-gray-400">
                      Use at least 8 characters. A mix of uppercase, lowercase,
                      numbers and symbols can improve strength.
                    </p>
                  </div>
                )}

                {/* Confirm Password Match */}
                {field.name === "confirmNewPassword" &&
                  confirmNewPassword.length > 0 && (
                    <div
                      id="password-match"
                      className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                        passwordMatches ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {passwordMatches ? (
                        <>
                          <Check size={14} />
                          Passwords match.
                        </>
                      ) : (
                        <>
                          <X size={14} />
                          Passwords do not match.
                        </>
                      )}
                    </div>
                  )}
              </div>
            ))}

            <div className="border-t border-gray-100 pt-6">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    <Save size={19} />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Account Information */}
        <div className="space-y-6">
          <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <User size={22} />
              </div>

              <h3 className="font-bold text-gray-900">Account Information</h3>
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                  <User size={15} />
                  Full Name
                </p>

                <p className="break-words text-sm font-semibold text-gray-800">
                  {student?.name || "Student"}
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                  <Mail size={15} />
                  Email Address
                </p>

                <p className="break-all text-sm font-semibold text-gray-800">
                  {student?.email || "Not available"}
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                  <CalendarDays size={15} />
                  Member Since
                </p>

                <p className="text-sm font-semibold text-gray-800">
                  {createdAt}
                </p>
              </div>
            </div>

            <Link
              to="/student/profile"
              className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-violet-200 px-4 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
            >
              Manage My Profile
            </Link>
          </section>

          {/* Security Information */}
          <section className="rounded-3xl border border-green-100 bg-green-50/70 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <ShieldCheck size={22} />
              </div>

              <h3 className="font-bold text-green-900">Security Tips</h3>
            </div>

            <ul className="mt-5 space-y-3 text-sm leading-6 text-green-800">
              <li>• Never share your password.</li>
              <li>• Avoid using the same password everywhere.</li>
              <li>• Always log out on shared devices.</li>
              <li>• Use a strong and unique password.</li>
            </ul>
          </section>

          {/* Logout Information */}
          <section className="rounded-3xl border border-red-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <LogOut size={21} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900">Sign Out</h3>

                <p className="mt-1 text-xs text-gray-500">
                  End your current session securely.
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              Use the Logout option in your dashboard sidebar to sign out.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default StudentSettings;
