import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  RefreshCw,
  Edit,
  Eye,
  Trash2,
  LoaderCircle,
  AlertCircle,
  BookOpen,
  CheckCircle,
  Archive,
  FileEdit,
  Layers,
  Wallet,
} from "lucide-react";

import api from "../../../services/api";

const AdminTestList = () => {
  const navigate = useNavigate();
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [statistics, setStatistics] = useState({
    totalTests: 0,
    publishedTests: 0,
    draftTests: 0,
    archivedTests: 0,
    freeTests: 0,
    paidTests: 0,
  });

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  // Prevent state updates after unmount.
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  // Debounce search input.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [search]);

  // Fetch test statistics.
  const fetchStatistics = useCallback(async () => {
    try {
      const response = await api.get("/tests/admin/statistics");
      const data = response.data?.data || response.data;

      if (!mountedRef.current) return;

      setStatistics({
        totalTests: Number(data.totalTests) || 0,
        publishedTests: Number(data.publishedTests) || 0,
        draftTests: Number(data.draftTests) || 0,
        archivedTests: Number(data.archivedTests) || 0,
        freeTests: Number(data.freeTests) || 0,
        paidTests: Number(data.paidTests) || 0,
      });
    } catch (err) {
      console.error("Unable to load test statistics:", err);
    }
  }, []);

  // Fetch tests with pagination, search and status filtering.
  const fetchTests = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    try {
      setLoading(true);
      setError("");
      setActionError("");

      const params = {
        page,
        limit: 10,
        search: debouncedSearch,
      };

      // IMPORTANT:
      // Do not send an empty status parameter.
      // The backend interprets an omitted status as All Statuses.
      if (status) {
        params.status = status;
      }

      const response = await api.get("/tests/admin", {
        params,
      });

      // Ignore outdated responses.
      if (!mountedRef.current || currentRequestId !== requestIdRef.current) {
        return;
      }

      const data = response.data?.data || response.data;

      const fetchedTests = Array.isArray(data.tests) ? data.tests : [];

      const total = Number(data.pagination?.total) || 0;

      const totalPages = Math.max(1, Number(data.pagination?.totalPages) || 1);

      setTests(fetchedTests);

      setPagination({
        total,
        totalPages,
      });

      // If the current page no longer exists, move to the last page.
      if (page > totalPages) {
        setPage(totalPages);
      }
    } catch (err) {
      if (!mountedRef.current || currentRequestId !== requestIdRef.current) {
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load tests. Please try again.",
      );

      setTests([]);
    } finally {
      if (mountedRef.current && currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, status]);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Refresh tests and statistics.
  const handleRefresh = async () => {
    setActionError("");

    await Promise.all([fetchTests(), fetchStatistics()]);
  };

  // Publish or archive a test.
  const handleStatusChange = async (test, newStatus) => {
    if (actionLoading) return;

    const action = newStatus === "published" ? "publish" : "archive";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${test.title}"?`,
    );

    if (!confirmed) return;

    setActionLoading(`${test._id}:status`);
    setActionError("");

    try {
      await api.patch(`/tests/${test._id}/status`, {
        status: newStatus,
      });

      if (!mountedRef.current) return;

      await Promise.all([fetchTests(), fetchStatistics()]);
    } catch (err) {
      if (!mountedRef.current) return;

      setActionError(
        err.response?.data?.message || `Unable to ${action} this test.`,
      );
    } finally {
      if (mountedRef.current) {
        setActionLoading("");
      }
    }
  };

  // Delete test.
  const handleDelete = async (test) => {
    if (actionLoading) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${test.title}"?\n\nThis action cannot be undone. Tests with existing payment history cannot be deleted.`,
    );

    if (!confirmed) return;

    setActionLoading(`${test._id}:delete`);
    setActionError("");

    try {
      await api.delete(`/tests/${test._id}`);

      if (!mountedRef.current) return;

      // If this was the only item on the page,
      // move to the previous page.
      if (tests.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchTests();
      }

      await fetchStatistics();
    } catch (err) {
      if (!mountedRef.current) return;

      setActionError(
        err.response?.data?.message || "Unable to delete this test.",
      );
    } finally {
      if (mountedRef.current) {
        setActionLoading("");
      }
    }
  };

  // Status badge styles.
  const statusStyles = {
    published: "bg-green-100 text-green-700",
    draft: "bg-amber-100 text-amber-700",
    archived: "bg-gray-100 text-gray-600",
  };

  // Statistics cards.
  const statisticCards = [
    {
      title: "Total Tests",
      value: statistics.totalTests,
      icon: BookOpen,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Published",
      value: statistics.publishedTests,
      icon: CheckCircle,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Draft",
      value: statistics.draftTests,
      icon: FileEdit,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Archived",
      value: statistics.archivedTests,
      icon: Archive,
      color: "bg-gray-100 text-gray-600",
    },
    {
      title: "Free Tests",
      value: statistics.freeTests,
      icon: Layers,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Paid Tests",
      value: statistics.paidTests,
      icon: Wallet,
      color: "bg-pink-50 text-pink-600",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-violet-600">
              EXAM MANAGEMENT
            </p>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Manage Tests
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create, preview, edit, publish and manage examination tests.
            </p>
          </div>

          <Link
            to="/admin/tests/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Create New Test
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statisticCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                      {card.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by test title, category or subject..."
              aria-label="Search tests"
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter tests by status"
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || Boolean(actionLoading)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Action Error */}
        {actionError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <p className="flex-1">{actionError}</p>

            <button
              type="button"
              onClick={() => setActionError("")}
              className="font-semibold text-red-700 hover:text-red-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Test List */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-violet-600">
              <LoaderCircle className="animate-spin" size={24} />
              Loading tests...
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <AlertCircle className="text-red-500" size={35} />

              <p className="mt-3 font-semibold text-gray-800">
                Unable to load tests
              </p>

              <p className="mt-1 max-w-md text-sm text-gray-500">{error}</p>

              <button
                type="button"
                onClick={fetchTests}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          ) : tests.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="rounded-2xl bg-violet-50 p-4 text-violet-500">
                <BookOpen size={35} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                {debouncedSearch || status
                  ? "No matching tests found"
                  : "No tests created yet"}
              </h3>

              <p className="mt-1 max-w-md text-sm text-gray-500">
                {debouncedSearch || status
                  ? "Try changing your search term or status filter."
                  : "Create your first test to start building your examination library."}
              </p>

              {debouncedSearch || status ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setDebouncedSearch("");
                    setStatus("");
                    setPage(1);
                  }}
                  className="mt-4 rounded-lg border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50"
                >
                  Clear Filters
                </button>
              ) : (
                <Link
                  to="/admin/tests/create"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  <Plus size={17} />
                  Create First Test
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Test</th>
                    <th className="px-6 py-4">Difficulty</th>
                    <th className="px-6 py-4">Questions</th>
                    <th className="px-6 py-4">Access</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {tests.map((test) => {
                    const StatusIcon =
                      test.status === "published"
                        ? CheckCircle
                        : test.status === "archived"
                          ? Archive
                          : FileEdit;

                    const isActionLoading = actionLoading.startsWith(
                      `${test._id}:`,
                    );

                    const isPublished = test.status === "published";

                    const nextStatus = isPublished ? "archived" : "published";

                    const actionType = isPublished ? "archive" : "publish";

                    return (
                      <tr
                        key={test._id}
                        className="transition hover:bg-violet-50/40"
                      >
                        {/* Test Details */}
                        <td className="px-6 py-4">
                          <p className="max-w-sm truncate font-semibold text-gray-900">
                            {test.title || "Untitled Test"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {test.category || "Uncategorized"}
                            {test.subject ? ` • ${test.subject}` : ""}
                          </p>
                        </td>

                        {/* Difficulty */}
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {test.difficulty || "Not set"}
                        </td>

                        {/* Questions */}
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {test.questions?.length || 0}
                        </td>

                        {/* Access */}
                        <td className="px-6 py-4 text-sm capitalize text-gray-700">
                          {test.accessType || "free"}

                          {test.accessType === "paid" && (
                            <p className="text-xs font-semibold text-gray-500">
                              ₹{Number(test.price || 0).toLocaleString("en-IN")}
                            </p>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                              statusStyles[test.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <StatusIcon size={13} />
                            {test.status || "Unknown"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            {/* Preview */}
                            <button
                              type="button"
                              title="Preview test"
                              aria-label={`Preview ${test.title}`}
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                navigate(`/admin/tests/view/${test._id}`)
                              }
                              className="rounded-lg border border-blue-100 p-2 text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Eye size={16} />
                            </button>

                            {/* Edit */}
                            <button
                              type="button"
                              title="Edit test"
                              aria-label={`Edit ${test.title}`}
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                navigate(`/admin/tests/edit/${test._id}`)
                              }
                              className="rounded-lg border border-violet-100 p-2 text-violet-600 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Edit size={16} />
                            </button>

                            {/* Publish / Archive */}
                            <button
                              type="button"
                              title={
                                isPublished ? "Archive test" : "Publish test"
                              }
                              aria-label={`${actionType} ${test.title}`}
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                handleStatusChange(test, nextStatus)
                              }
                              className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                isPublished
                                  ? "border-amber-100 text-amber-600 hover:bg-amber-50"
                                  : "border-green-100 text-green-600 hover:bg-green-50"
                              }`}
                            >
                              {isActionLoading ? (
                                <LoaderCircle
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : isPublished ? (
                                <Archive size={16} />
                              ) : (
                                <CheckCircle size={16} />
                              )}
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              title="Delete test"
                              aria-label={`Delete ${test.title}`}
                              disabled={Boolean(actionLoading)}
                              onClick={() => handleDelete(test)}
                              className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {actionLoading === `${test._id}:delete` ? (
                                <LoaderCircle
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && tests.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing {tests.length} of {pagination.total} tests
                <span className="mx-2 text-gray-300">|</span>
                Page {page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || Boolean(actionLoading)}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    page >= pagination.totalPages || Boolean(actionLoading)
                  }
                  onClick={() =>
                    setPage((current) =>
                      Math.min(pagination.totalPages, current + 1),
                    )
                  }
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default AdminTestList;
