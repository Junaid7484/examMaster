import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  BarChart3,
  User,
  Settings,
  LogOut,
  GraduationCap,
  X,
  CalendarDays,
  History,
  CreditCard,
} from "lucide-react";

import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const menuItems = [
  {
    label: "Dashboard",
    path: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Explore Tests",
    path: "/tests",
    icon: BookOpen,
  },
  {
    label: "Leaderboard",
    path: "/leaderboard",
    icon: Trophy,
  },
  {
    label: "My Performance",
    path: "/student/performance",
    icon: BarChart3,
  },
  {
    label: "My Payments",
    path: "/student/payments",
    icon: CreditCard,
  },
  {
    label: "My Profile",
    path: "/student/profile",
    icon: User,
  },
  {
    label: "Daily Challenge",
    path: "/student/daily-challenge",
    icon: CalendarDays,
  },
  {
    label: "Challenge History",
    path: "/student/daily-challenge/history",
    icon: History,
  },
  {
    label: "Settings",
    path: "/student/settings",
    icon: Settings,
  },
];

const DashboardSidebar = ({ isOpen = false, onClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const closeSidebar = () => {
    if (onClose) {
      onClose();
    }
  };

  const handleLogout = () => {
    closeSidebar();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-r border-violet-100 bg-white transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:z-0 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-violet-100 px-6">
          <Link
            to="/"
            onClick={closeSidebar}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-700 text-white shadow-sm">
              <GraduationCap size={25} />
            </div>

            <span className="text-xl font-extrabold text-gray-900">
              Exam<span className="text-violet-700">Master</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-2 text-gray-500 hover:bg-violet-50 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* Scrollable Menu Area */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
            Student Menu
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.label}
                  to={item.path}
                  end={
                    item.path === "/student/dashboard" ||
                    item.path === "/student/daily-challenge"
                  }
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-violet-700 text-white shadow-md shadow-violet-200"
                        : "text-gray-600 hover:bg-violet-50 hover:text-violet-700"
                    }`
                  }
                >
                  <Icon size={19} className="shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Pinned Footer */}
        <div className="shrink-0 border-t border-violet-100 p-5">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut size={19} className="shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
