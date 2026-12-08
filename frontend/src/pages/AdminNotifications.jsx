import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Bell,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Users,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Power,
  Filter,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import NotificationForm from "../components/admin/notifications/NotificationForm";

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [recipientFilter, setRecipientFilter] = useState("any");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Prevent older API responses from overwriting newer results.
  const requestIdRef = useRef(0);

  // Fetch notifications.
  const fetchNotifications = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 20,
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (typeFilter !== "all") {
        params.type = typeFilter;
      }

      if (recipientFilter !== "any") {
        params.recipient = recipientFilter;
      }

      const response = await api.get("/admin/notifications", {
        params,
      });

      if (requestId !== requestIdRef.current) return;

      const data = response.data?.data || response.data;

      const notificationList = Array.isArray(data)
        ? data
        : data?.notifications || [];

      setNotifications(notificationList);

      setPagination(
        data?.pagination || {
          total: notificationList.length,
          page,
          totalPages: 1,
        },
      );
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setError(
        err.response?.data?.message || "Unable to load sent notifications.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, statusFilter, typeFilter, recipientFilter]);

  useEffect(() => {
    fetchNotifications();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchNotifications]);

  // Create notification.
  const handleCreateNotification = async (formData) => {
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await api.post("/admin/notifications", formData);

      const data = response.data?.data || response.data;

      setSuccess(
        response.data?.message ||
          data?.message ||
          "Notification sent successfully.",
      );

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchNotifications();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send notification.");

      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // Activate or deactivate notification.
  const handleToggleStatus = async (notification) => {
    const notificationId = notification._id;

    if (!notificationId || actionLoadingId) return;

    const newStatus = !notification.isActive;

    try {
      setActionLoadingId(notificationId);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/notifications/${notificationId}/status`,
        {
          isActive: newStatus,
        },
      );

      setSuccess(
        response.data?.message || "Notification status updated successfully.",
      );

      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update notification status.",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Apply filters.
  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
    setSuccess("");
    setError("");
  };

  // Clear all filters.
  const clearFilters = () => {
    setStatusFilter("all");
    setTypeFilter("all");
    setRecipientFilter("any");
    setPage(1);
    setError("");
    setSuccess("");
  };

  // Format date.
  const formatDate = (date) => {
    if (!date) return "N/A";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "N/A";
    }

    return value.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const hasFilters =
    statusFilter !== "all" || typeFilter !== "all" || recipientFilter !== "any";

  return (
    <div className="w-full space-y-7">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-700 to-purple-600 p-6 text-white shadow-lg shadow-violet-200 sm:p-8">
        <div className="mb-5">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-100 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-violet-100">
              <Bell size={19} />
              <span className="text-sm font-semibold">Administration</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Notification Management
            </h1>

            <p className="mt-2 text-sm text-violet-100">
              Send announcements and manage student notifications.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      {/* Success Message */}
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Create Notification */}
      <NotificationForm
        onSubmit={handleCreateNotification}
        submitting={submitting}
      />

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Matching Notifications
            </p>

            <div className="rounded-xl bg-violet-100 p-2.5 text-violet-700">
              <Bell size={20} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-extrabold text-violet-700">
            {pagination.total ?? 0}
          </p>

          <p className="mt-1 text-xs text-gray-400">Based on current filters</p>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Current Page</p>

            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
              <CalendarDays size={20} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-extrabold text-gray-900">
            {pagination.page || page} / {pagination.totalPages || 1}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            20 notifications per page
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={19} className="text-violet-600" />

            <h2 className="font-bold text-gray-900">Filter Notifications</h2>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-violet-700 transition hover:text-violet-900"
            >
              Clear all filters
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Status Filter */}
          <div>
            <label
              htmlFor="notification-status"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Status
            </label>

            <select
              id="notification-status"
              value={statusFilter}
              onChange={(event) =>
                handleFilterChange(setStatusFilter, event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <label
              htmlFor="notification-type"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Notification Type
            </label>

            <select
              id="notification-type"
              value={typeFilter}
              onChange={(event) =>
                handleFilterChange(setTypeFilter, event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="all">All Types</option>
              <option value="test">Test</option>
              <option value="result">Result</option>
              <option value="challenge">Challenge</option>
              <option value="competition">Competition</option>
              <option value="certificate">Certificate</option>
              <option value="announcement">Announcement</option>
              <option value="system">System</option>
            </select>
          </div>

          {/* Recipient Filter */}
          <div>
            <label
              htmlFor="notification-recipient"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Recipient
            </label>

            <select
              id="notification-recipient"
              value={recipientFilter}
              onChange={(event) =>
                handleFilterChange(setRecipientFilter, event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="any">All Recipients</option>
              <option value="all">All Students</option>
              <option value="individual">Individual Students</option>
            </select>
          </div>
        </div>
      </section>

      {/* Sent Notifications */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Sent Notifications
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review, filter, and manage notifications sent to students.
            </p>
          </div>

          <span className="text-sm font-medium text-gray-500">
            {notifications.length} displayed
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-violet-100 bg-white">
            <LoaderCircle size={34} className="animate-spin text-violet-600" />

            <p className="mt-3 text-sm text-gray-500">
              Loading notifications...
            </p>
          </div>
        ) : error && notifications.length === 0 ? (
          <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
            <AlertCircle size={36} className="mx-auto text-red-500" />

            <h3 className="mt-3 font-bold text-gray-900">
              Unable to load notifications
            </h3>

            <p className="mt-2 text-sm text-gray-500">Please try again.</p>

            <button
              type="button"
              onClick={fetchNotifications}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-800"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-violet-100 bg-white p-12 text-center">
            <Bell size={40} className="mx-auto text-violet-300" />

            <h3 className="mt-4 font-bold text-gray-900">
              No notifications found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your filters or create a new notification.
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-bold text-violet-700 hover:text-violet-900"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const isActionLoading = actionLoadingId === notification._id;

              const recipient = notification.student;

              const recipientName =
                recipient && typeof recipient === "object"
                  ? recipient.name || recipient.email || "Individual student"
                  : recipient
                    ? "Individual student"
                    : "All students";

              return (
                <article
                  key={notification._id}
                  className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900">
                          {notification.title}
                        </h3>

                        <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold capitalize text-violet-700">
                          {notification.type || "announcement"}
                        </span>
                      </div>

                      <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-gray-600">
                        {notification.message}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(notification.createdAt)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} />
                          {recipientName}
                        </span>
                      </div>

                      {notification.link && (
                        <a
                          href={notification.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex max-w-full items-center gap-1.5 break-all text-xs font-semibold text-violet-700 hover:text-violet-900"
                        >
                          <ExternalLink size={13} className="shrink-0" />
                          {notification.link}
                        </a>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          notification.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {notification.isActive ? "Active" : "Inactive"}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(notification)}
                        disabled={
                          Boolean(actionLoadingId) || submitting || loading
                        }
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          notification.isActive
                            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {isActionLoading ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Power size={15} />
                        )}

                        {notification.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={() => setPage((previous) => Math.max(1, previous - 1))}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span className="text-sm font-semibold text-gray-600">
              Page {pagination.page || page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setPage((previous) =>
                  Math.min(pagination.totalPages, previous + 1),
                )
              }
              disabled={page >= pagination.totalPages}
              className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminNotifications;
