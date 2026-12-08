import { useCallback, useEffect, useState } from "react";
import { Bell, Menu, Search, LogOut } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../../services/api";

const DashboardNavbar = ({ onMenuClick }) => {
  const { student, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  const studentName = student?.name || "Student";
  const studentEmail = student?.email || "Welcome to ExamMaster";

  const initials = studentName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Fetch unread notification count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/notifications", {
        params: { page: 1, limit: 1 },
      });

      const data = response.data?.data || response.data;

      setUnreadCount(Number(data?.unreadCount) || 0);
    } catch {
      // Keep the previous count if the request fails.
    }
  }, []);

  // Refresh when pathname changes
  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount, location.pathname]);

  // Refresh when browser tab becomes active
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchUnreadCount();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchUnreadCount]);

  const handleNotifications = () => {
    navigate("/student/notifications");
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-violet-100 bg-white/95 px-4 backdrop-blur-xl sm:px-7">
      {/* Left Section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-gray-600 hover:bg-violet-50 lg:hidden"
          aria-label="Open dashboard menu"
        >
          <Menu size={23} />
        </button>

        <div>
          <p className="text-sm font-bold text-gray-900 sm:text-base">
            Student Portal
          </p>

          <p className="hidden text-xs text-gray-400 sm:block">
            Your learning space
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Search */}
        <button
          type="button"
          aria-label="Search"
          title="Search feature coming soon"
          className="rounded-xl p-2 text-gray-500 transition hover:bg-violet-50 hover:text-violet-700"
        >
          <Search size={20} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          onClick={handleNotifications}
          aria-label={`Open notifications. ${unreadCount} unread`}
          title="View notifications"
          className="relative rounded-xl p-2 text-gray-500 transition hover:bg-violet-50 hover:text-violet-700"
        >
          <Bell size={21} />

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* Student Profile */}
        <div className="flex items-center gap-2 border-l border-gray-100 pl-3 sm:pl-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">
            {initials || "ST"}
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-40 truncate text-sm font-bold text-gray-800">
              {studentName}
            </p>

            <p className="max-w-40 truncate text-xs text-gray-400">
              {studentEmail}
            </p>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
            aria-label="Logout"
            className="ml-1 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            {loggingOut ? (
              <span className="text-xs">...</span>
            ) : (
              <LogOut size={18} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default DashboardNavbar;
