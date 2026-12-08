import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  FileText,
  Trophy,
  CalendarDays,
  Award,
  Megaphone,
  Settings,
  ArrowRight,
  Inbox,
} from "lucide-react";

import api from "../../../services/api";

const iconMap = {
  test: FileText,
  result: CheckCheck,
  challenge: CalendarDays,
  competition: Trophy,
  certificate: Award,
  announcement: Megaphone,
  system: Settings,
};

const NotificationList = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications", {
        params: { page, limit: 10 },
      });

      const data = response.data?.data || response.data;

      setNotifications(Array.isArray(data) ? data : data.notifications || []);

      setUnreadCount(Number(data.unreadCount) || 0);
      setTotalPages(Math.max(1, Number(data.pagination?.totalPages) || 1));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark one notification as read
  const handleMarkRead = async (notificationId) => {
    const notification = notifications.find(
      (item) => item._id === notificationId,
    );

    if (!notification || notification.isRead || actionLoading) return;

    try {
      setActionLoading(notificationId);
      setError("");

      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId ? { ...item, isRead: true } : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to mark notification as read.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || actionLoading) return;

    try {
      setActionLoading("all");
      setError("");

      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update notifications.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // Dismiss notification for this student only
  const handleDelete = async (notificationId) => {
    const notification = notifications.find(
      (item) => item._id === notificationId,
    );

    if (!notification || actionLoading) return;

    try {
      setActionLoading(notificationId);
      setError("");

      await api.delete(`/notifications/${notificationId}`);

      if (!notification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      const remaining = notifications.filter(
        (item) => item._id !== notificationId,
      );

      setNotifications(remaining);

      // If the page becomes empty, move to the previous page.
      if (remaining.length === 0 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchNotifications();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to dismiss notification.",
      );
    } finally {
      setActionLoading("");
    }
  };

  const filteredNotifications = notifications.filter(
    (notification) => filter === "all" || !notification.isRead,
  );

  const getTime = (date) => {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return value.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-violet-100 p-3 text-violet-700">
            <Bell size={25} />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              Notifications
            </h2>
            <p className="text-sm text-gray-500">
              Stay updated with your ExamMaster activities.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchNotifications}
          disabled={loading || Boolean(actionLoading)}
          className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Unread Notifications
            </p>
            <p className="mt-1 text-3xl font-extrabold text-violet-700">
              {unreadCount}
            </p>
          </div>

          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={loading || unreadCount === 0 || Boolean(actionLoading)}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading === "all" ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <CheckCheck size={17} />
            )}
            Mark All as Read
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            filter === "all"
              ? "bg-violet-600 text-white"
              : "border border-violet-100 bg-white text-gray-600 hover:bg-violet-50"
          }`}
        >
          All
        </button>

        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            filter === "unread"
              ? "bg-violet-600 text-white"
              : "border border-violet-100 bg-white text-gray-600 hover:bg-violet-50"
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Notification List */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-violet-100 bg-white">
          <LoaderCircle size={34} className="animate-spin text-violet-600" />
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="rounded-2xl border border-violet-100 bg-white px-6 py-16 text-center">
          <Inbox size={42} className="mx-auto text-violet-400" />

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            {filter === "unread"
              ? "You're all caught up!"
              : "No notifications yet"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {filter === "unread"
              ? "You have no unread notifications."
              : "New updates will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const Icon = iconMap[notification.type] || Bell;
            const busy = actionLoading === notification._id;

            return (
              <article
                key={notification._id}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
                  notification.isRead
                    ? "border-gray-100"
                    : "border-violet-200 bg-violet-50/40"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="shrink-0 rounded-xl bg-violet-100 p-3 text-violet-700">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-gray-900">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {notification.message}
                    </p>

                    <p className="mt-3 text-xs text-gray-400">
                      {getTime(notification.createdAt)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {notification.link && (
                        <Link
                          to={notification.link}
                          className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:text-violet-900"
                        >
                          View Details
                          <ArrowRight size={15} />
                        </Link>
                      )}

                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(notification._id)}
                          disabled={Boolean(actionLoading)}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-violet-700 disabled:opacity-50"
                        >
                          {busy ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Check size={15} />
                          )}
                          Mark as Read
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(notification._id)}
                        disabled={Boolean(actionLoading)}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-red-500 hover:text-red-700 disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setPage((previous) => Math.max(1, previous - 1))}
            disabled={page === 1 || Boolean(actionLoading)}
            className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm font-semibold text-gray-600">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setPage((previous) => Math.min(totalPages, previous + 1))
            }
            disabled={page === totalPages || Boolean(actionLoading)}
            className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationList;
