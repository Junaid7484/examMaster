import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  ClipboardList,
  Trophy,
  LogOut,
  BarChart3,
  CreditCard,
  Menu,
  X,
  Globe,
  Bell,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  ListChecks,
  Users,
  TrendingUp,
  Layers
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";

const navigationGroups = [
  {
    title: "Main Menu",
    items: [
      {
        title: "Dashboard",
        icon: LayoutDashboard,
        link: "/admin/dashboard",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        title: "Create Challenge",
        icon: PlusCircle,
        link: "/admin/daily-challenges/create",
      },
      {
        title: "Manage Challenges",
        icon: CalendarDays,
        link: "/admin/daily-challenges",
      },
      {
        title: "Manage Tests",
        icon: ClipboardList,
        link: "/admin/tests",
      },
      {
        title: "Test Analytics",
        icon: BarChart3,
        link: "/admin/test-analytics",
      },
      {
        title: "Payments",
        icon: CreditCard,
        link: "/admin/payments",
      },
      {
        title: "Notifications",
        icon: Bell,
        link: "/admin/notifications",
      },
      {
        title: "Academic Management",
        icon: BookOpen,
        link: "/admin/academic-management",
      },
      {
        title: "Test Series Management",
        icon: Layers,
        link: "/admin/test-series",
      },
      {
        title: "Leaderboard",
        icon: Trophy,
        link: "/leaderboard",
        external: true,
      },
      {
        title: "Manage Students",
        icon: Users,
        link: "/admin/students",
      },
      {
        title: "Student Performance",
        icon: TrendingUp,
        link: "/admin/student-performance",
      },
    ],
  },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Admin logout failed:", error);
    }
  };

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-20 items-center justify-between border-b border-gray-100 px-5">
        <Link
          to="/admin/dashboard"
          onClick={mobile ? closeMobileSidebar : undefined}
          className="flex min-w-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-violet-800 text-white shadow-lg shadow-violet-200">
            <BookOpen size={23} />
          </div>

          {(!sidebarCollapsed || mobile) && (
            <div>
              <h1 className="text-lg font-extrabold text-gray-900">
                ExamMaster
              </h1>
              <p className="text-xs font-medium text-violet-600">
                Administration
              </p>
            </div>
          )}
        </Link>

        {mobile && (
          <button
            type="button"
            onClick={closeMobileSidebar}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={21} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-6">
        {navigationGroups.map((group) => (
          <div key={group.title} className="mb-7">
            <p
              className={`mb-3 px-3 text-[11px] font-bold uppercase tracking-widest text-gray-400 ${
                sidebarCollapsed && !mobile ? "text-center" : ""
              }`}
            >
              {sidebarCollapsed && !mobile ? "•••" : group.title}
            </p>

            <nav className="space-y-1.5">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.title}
                    to={item.link}
                    end={
                      item.link === "/admin/dashboard" ||
                      item.link === "/admin/daily-challenges/create" ||
                      item.link === "/leaderboard"
                    }
                    onClick={mobile ? closeMobileSidebar : undefined}
                    title={sidebarCollapsed && !mobile ? item.title : undefined}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                        isActive
                          ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                          : "text-gray-600 hover:bg-violet-50 hover:text-violet-700"
                      } ${sidebarCollapsed && !mobile ? "justify-center" : ""}`
                    }
                  >
                    <Icon size={19} className="shrink-0" />

                    {(!sidebarCollapsed || mobile) && (
                      <>
                        <span className="flex-1">{item.title}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Logout */}
      <div className="border-t border-gray-100 p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={sidebarCollapsed && !mobile ? "Logout" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 ${
            sidebarCollapsed && !mobile ? "justify-center" : ""
          }`}
        >
          <LogOut size={19} className="shrink-0" />
          {(!sidebarCollapsed || mobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-gray-200 bg-white transition-all duration-300 lg:block ${
          sidebarCollapsed ? "w-20" : "w-72"
        }`}
      >
        <SidebarContent />

        <button
          type="button"
          onClick={() => setSidebarCollapsed((previous) => !previous)}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-24 flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:text-violet-600"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={15} />
          ) : (
            <PanelLeftClose size={15} />
          )}
        </button>
      </aside>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={closeMobileSidebar}
            className="absolute inset-0 bg-gray-950/50"
          />

          <aside className="absolute inset-y-0 left-0 w-[285px] max-w-[85vw] shadow-2xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
        }`}
      >
        {/* Persistent Top Navbar */}
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
          <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open sidebar"
                className="rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-violet-50 hover:text-violet-700 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                  ExamMaster Admin
                </h2>
                <p className="hidden text-xs text-gray-500 sm:block">
                  Administration Panel
                </p>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 sm:px-4 sm:text-sm"
            >
              <Globe size={16} />
              Visit Website
            </Link>
          </div>
        </header>

        {/* Each Admin Page Appears Here */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
