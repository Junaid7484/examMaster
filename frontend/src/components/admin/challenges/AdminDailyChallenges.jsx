import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../../../services/api";
import DailyChallengeForm from "./DailyChallengeForm";

const AdminDailyChallenges = () => {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleCreateChallenge = async (formData) => {
    try {
      setSubmitting(true);
      setSuccess("");
      setError("");

      const response = await api.post("/admin/daily-challenges", formData);

      setSuccess(
        response.data?.message || "Daily Challenge created successfully!",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create the challenge. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-7">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-violet-50 hover:text-violet-700"
          >
            <ArrowLeft size={19} />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="text-violet-600" size={22} />
              <h1 className="text-2xl font-bold text-gray-900">
                Create Daily Challenge
              </h1>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Prepare a new challenge for your students.
            </p>
          </div>
        </div>

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} className="shrink-0" />
            <div>
              <p className="font-semibold">{success}</p>
              <p className="mt-1">
                Students can access this challenge on its scheduled date.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <DailyChallengeForm
          onSubmit={handleCreateChallenge}
          submitting={submitting}
        />
      </div>
    </main>
  );
};

export default AdminDailyChallenges;
