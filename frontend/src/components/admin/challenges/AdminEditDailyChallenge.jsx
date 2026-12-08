import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";

import api from "../../../services/api";
import DailyChallengeForm from "./DailyChallengeForm";

const AdminEditDailyChallenge = () => {
  const { challengeId } = useParams();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/admin/daily-challenges?page=1&limit=100`,
        );

        const data = response.data?.data || response.data;
        const found = (data.challenges || []).find(
          (item) => item._id === challengeId,
        );

        if (!found) {
          setError(
            "Challenge not found. It may not be included in the first 100 results.",
          );
          return;
        }

        setChallenge(found);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load challenge details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchChallenge();
  }, [challengeId]);

  const handleUpdate = async (formData) => {
    try {
      setError("");

      await api.patch(`/admin/daily-challenges/${challengeId}`, formData);

      navigate("/admin/daily-challenges", {
        replace: true,
        state: {
          message: "Daily challenge updated successfully.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update daily challenge.",
      );
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50">
        <LoaderCircle size={36} className="animate-spin text-violet-600" />
        <p className="mt-3 text-sm text-gray-500">Loading challenge...</p>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Unable to open challenge
          </h2>
          <p className="mt-3 text-sm text-red-600">{error}</p>
          <Link
            to="/admin/daily-challenges"
            className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Back to Challenges
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin/daily-challenges"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to Challenges
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Edit Daily Challenge
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Update the challenge information and questions.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <DailyChallengeForm
          initialData={challenge}
          onSubmit={handleUpdate}
          submitLabel="Save Changes"
        />
      </div>
    </main>
  );
};

export default AdminEditDailyChallenge;
