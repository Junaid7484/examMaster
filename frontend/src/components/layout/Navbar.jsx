import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Menu,
  X,
  LayoutDashboard,
  UserCircle,
  LogOut,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const { student, isAuthenticated, logout, loading } = useAuth();
  const navigate = useNavigate();

  const role = student?.role?.toLowerCase();

  const dashboardPath =
    role === "admin" ? "/admin/dashboard" : "/student/dashboard";

  const profilePath =
    role === "admin" ? "/admin/dashboard" : "/student/profile";

  const links = [
    { name: "Home", path: "/", end: true },
    { name: "Categories", path: "/categories" },
    { name: "Tests", path: "/tests/browse" },
    { name: "Leaderboard", path: "/leaderboard" },
    { name: "About", path: "/about" },
  ];

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? "text-violet-700" : "text-slate-600 hover:text-violet-700"
    }`;

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-violet-100 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-800 text-white shadow-lg shadow-violet-200">
            <GraduationCap size={27} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            Exam<span className="text-violet-600">Master</span>
          </span>
        </Link>

        {!loading && (
          <>
            {/* Public Navigation: Only Guests */}
            {!isAuthenticated && (
              <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
                {links.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    end={link.end}
                    className={linkClass}
                  >
                    {link.name}
                  </NavLink>
                ))}
              </nav>
            )}

            {/* Desktop Authentication */}
            <div className="hidden items-center gap-3 lg:flex">
              {isAuthenticated ? (
                <>
                  <Link
                    to={profilePath}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
                  >
                    <UserCircle size={19} />
                    <span className="max-w-28 truncate">
                      {student?.name || "My Account"}
                    </span>
                  </Link>

                  <Link
                    to={dashboardPath}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-xl px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800"
                  >
                    Get Started
                    <ArrowRight size={17} />
                  </Link>
                </>
              )}
            </div>
          </>
        )}

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          className="rounded-xl p-2.5 text-slate-700 transition hover:bg-violet-50 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && !loading && (
        <div className="border-t border-violet-100 bg-white px-5 py-6 shadow-xl lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-5">
            {/* Public Links: Only Guests */}
            {!isAuthenticated && (
              <>
                {links.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    end={link.end}
                    onClick={closeMenu}
                    className={linkClass}
                  >
                    {link.name}
                  </NavLink>
                ))}
              </>
            )}

            <div className="flex flex-col gap-3 border-t border-violet-100 pt-5">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-violet-50 p-4">
                    <UserCircle
                      size={25}
                      className="shrink-0 text-violet-700"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {student?.name || "My Account"}
                      </p>

                      <p className="text-xs font-medium capitalize text-violet-700">
                        {role || "Student"} Account
                      </p>
                    </div>
                  </div>

                  <Link
                    to={dashboardPath}
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <Link
                    to={profilePath}
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-sm font-bold text-violet-700"
                  >
                    <UserCircle size={18} />
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="rounded-xl border border-violet-200 px-4 py-3 text-center text-sm font-bold text-violet-700"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="rounded-xl bg-violet-700 px-4 py-3 text-center text-sm font-bold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
