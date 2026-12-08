import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, CheckCircle2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

const ResetPasswordForm = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!token) {
      setError("Invalid or missing password reset token.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Connect the secure backend reset-password API in a later stage.
    setSuccess(true);
    setError("");
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

  if (!token) {
    return (
      <div className="space-y-5 text-center">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No reset token was found. Please request a new password reset link.
        </div>

        <Link
          to="/forgot-password"
          className="inline-flex font-bold text-violet-700 hover:underline"
        >
          Request another reset link
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={34} />
        </div>

        <h2 className="text-xl font-bold text-gray-900">
          Form validation completed
        </h2>

        <p className="text-sm leading-6 text-gray-500">
          The reset form passed frontend validation. Your password has not been
          changed because the backend reset API is not connected yet.
        </p>

        <Link
          to="/login"
          className="inline-flex rounded-xl bg-violet-700 px-6 py-3 font-bold text-white hover:bg-violet-800"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          New Password
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your new password"
            minLength={8}
            autoComplete="new-password"
            required
            className={inputClass}
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Confirm New Password
        </label>

        <div className="relative">
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your new password"
            autoComplete="new-password"
            required
            className={inputClass}
          />

          <button
            type="button"
            onClick={() => setShowConfirmPassword((value) => !value)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
          >
            {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Your password must contain at least 8 characters.
      </p>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 font-bold text-white transition hover:bg-violet-800"
      >
        <LockKeyhole size={18} />
        Reset Password
      </button>
    </form>
  );
};

export default ResetPasswordForm;
