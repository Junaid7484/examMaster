import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Plus,
  RefreshCw,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Power,
  Trash2,
  Edit,
} from "lucide-react";

import api from "../../../services/api";

const getChallengeStatus = (challenge) => {
  if (!challenge.isActive) return "Inactive";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const challengeDate = new Date(challenge.date);
  challengeDate.setHours(0, 0, 0, 0);

  if (challengeDate > today) return "Upcoming";
  if (challengeDate < today) return "Completed";

  return "Scheduled for today";
};

const statusStyles = {
  Inactive: "bg-gray-100 text-gray-600",
  Upcoming: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  "Scheduled for today": "bg-violet-50 text-violet-700",
};

const AdminDailyChallengeList = () => {
  const navigate = useNavigate();

  const [challenges, setChallenges] = useState([]);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // Fetch challenges
  const fetchChallenges = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/admin/daily-challenges?page=${page}&limit=10`,
      );

      const data = response.data?.data || response.data;

      setChallenges(data.challenges || []);

      setPagination(
        data.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load daily challenges.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChallenges(1);
  }, [fetchChallenges]);

  // Edit challenge
  const handleEdit = (challenge) => {
    navigate(`/admin/daily-challenges/edit/${challenge._id}`);
  };

  // Activate / Deactivate challenge
  const handleToggleStatus = async (challenge) => {
    const nextStatus = !challenge.isActive;

    try {
      setActionLoading(challenge._id);
      setError("");
      setSuccess("");

      await api.patch(`/admin/daily-challenges/${challenge._id}/status`, {
        isActive: nextStatus,
      });

      setChallenges((previous) =>
        previous.map((item) =>
          item._id === challenge._id ? { ...item, isActive: nextStatus } : item,
        ),
      );

      setSuccess(
        nextStatus
          ? "Challenge activated successfully."
          : "Challenge deactivated successfully.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update challenge status.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // Delete challenge
  const handleDelete = async (challenge) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${challenge.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(challenge._id);
      setError("");
      setSuccess("");

      await api.delete(`/admin/daily-challenges/${challenge._id}`);

      const remaining = challenges.filter((item) => item._id !== challenge._id);

      setSuccess("Challenge deleted successfully.");

      if (remaining.length === 0 && pagination.page > 1) {
        await fetchChallenges(pagination.page - 1);
      } else {
        setChallenges(remaining);

        setPagination((previous) => {
          const newTotal = Math.max(0, previous.total - 1);

          return {
            ...previous,
            total: newTotal,
            totalPages: Math.ceil(newTotal / previous.limit),
          };
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete this challenge.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/dashboard"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-violet-50 hover:text-violet-700"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Daily Challenges
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                View and manage your scheduled challenges.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => fetchChallenges(pagination.page)}
              disabled={loading || Boolean(actionLoading)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/admin/daily-challenges/create"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Plus size={18} />
              Create Challenge
            </Link>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Summary */}
        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <CalendarDays size={24} />
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Challenges
              </p>

              <p className="text-2xl font-extrabold text-gray-900">
                {pagination.total}
              </p>
            </div>
          </div>
        </section>

        {/* Challenge Table */}
        <section className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-5">
            <h2 className="font-bold text-gray-900">All Challenges</h2>

            <p className="mt-1 text-sm text-gray-500">
              Create, edit, activate, deactivate and delete challenges.
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />

              <p className="mt-4 text-sm text-gray-500">
                Loading challenges...
              </p>
            </div>
          ) : challenges.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <BookOpen size={30} />
              </div>

              <h3 className="mt-4 font-bold text-gray-900">
                No challenges found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                You haven't created any daily challenges yet. Start by creating
                your first challenge.
              </p>

              <Link
                to="/admin/daily-challenges/create"
                className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Create First Challenge
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] text-left">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Challenge</th>

                      <th className="px-5 py-4 font-semibold">Category</th>

                      <th className="px-5 py-4 font-semibold">Difficulty</th>

                      <th className="px-5 py-4 font-semibold">Questions</th>

                      <th className="px-5 py-4 font-semibold">Date</th>

                      <th className="px-5 py-4 font-semibold">Status</th>

                      <th className="px-5 py-4 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {challenges.map((challenge) => {
                      const status = getChallengeStatus(challenge);
                      const busy = actionLoading === challenge._id;

                      return (
                        <tr
                          key={challenge._id}
                          className="transition hover:bg-violet-50/40"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-900">
                              {challenge.title}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {challenge.duration} minutes
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {challenge.category}
                          </td>

                          <td className="px-5 py-4">
                            <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                              {challenge.difficulty}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {challenge.questions?.length || 0}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {formatDate(challenge.date)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
                            >
                              {status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              {/* Edit */}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleEdit(challenge)}
                                title="Edit challenge"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100 disabled:opacity-50"
                              >
                                <Edit size={17} />
                              </button>

                              {/* Activate / Deactivate */}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleStatus(challenge)}
                                title={
                                  challenge.isActive
                                    ? "Deactivate challenge"
                                    : "Activate challenge"
                                }
                                className={`flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-50 ${
                                  challenge.isActive
                                    ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                }`}
                              >
                                <Power size={17} />
                              </button>

                              {/* Delete */}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDelete(challenge)}
                                title="Delete challenge"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                              >
                                <Trash2 size={17} />
                              </button>

                              {busy && (
                                <span className="text-xs text-gray-400">
                                  Saving...
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-gray-500">
                  Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
                  {" · "}
                  {pagination.total} total challenges
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={loading || pagination.page <= 1}
                    onClick={() => fetchChallenges(pagination.page - 1)}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={
                      loading || pagination.page >= pagination.totalPages
                    }
                    onClick={() => fetchChallenges(pagination.page + 1)}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default AdminDailyChallengeList;
