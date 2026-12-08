import { Link } from "react-router-dom";
import {
  GraduationCap,
  ArrowUp,
  Mail,
  MapPin,
  Phone,
  BookOpen,
  Trophy,
  Users,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "All Tests", path: "/tests" },
    { name: "Categories", path: "/categories" },
    { name: "Leaderboard", path: "/leaderboard" },
  ];

  const studentLinks = [
    { name: "Login", path: "/login" },
    { name: "Create Account", path: "/register" },
    { name: "Contact Us", path: "/contact" },
  ];

  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-600">
                <GraduationCap size={27} />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">
                Exam<span className="text-purple-400">Master</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Learn, practice, and achieve your goals with ExamMaster. Prepare
              smarter with online tests, performance tracking, and learning
              resources designed for every student.
            </p>

            <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">
              <BookOpen size={17} className="text-purple-400" />
              <span>Learn. Practice. Succeed.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold">Quick Links</h3>
            <div className="mt-6 flex flex-col gap-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="w-fit text-sm text-slate-400 transition hover:translate-x-1 hover:text-purple-400"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Student Links */}
          <div>
            <h3 className="text-lg font-bold">For Students</h3>
            <div className="mt-6 flex flex-col gap-3">
              {studentLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="w-fit text-sm text-slate-400 transition hover:translate-x-1 hover:text-purple-400"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="mt-7 flex items-center gap-3 text-sm text-slate-400">
              <Trophy size={17} className="text-purple-400" />
              <span>Challenge yourself every day</span>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-lg font-bold">Our Platform</h3>
            <div className="mt-6 space-y-4 text-sm text-slate-400">
              <div className="flex items-start gap-3">
                <Users size={18} className="mt-0.5 shrink-0 text-purple-400" />
                <span>Built for students of all learning levels</span>
              </div>

              <div className="flex items-start gap-3">
                <BookOpen
                  size={18}
                  className="mt-0.5 shrink-0 text-purple-400"
                />
                <span>Practice tests and learning resources</span>
              </div>

              <div className="flex items-start gap-3">
                <Trophy size={18} className="mt-0.5 shrink-0 text-purple-400" />
                <span>Track progress and celebrate achievements</span>
              </div>
            </div>

            <Link
              to="/tests"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
            >
              Explore Tests
              <ArrowUp size={16} className="rotate-45" />
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-slate-500">
            © {currentYear} ExamMaster. All rights reserved.
          </p>

          <p className="text-xs text-slate-500">
            Designed to help students learn and perform better.
          </p>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-purple-400"
          >
            Back to top
            <ArrowUp size={15} />
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
