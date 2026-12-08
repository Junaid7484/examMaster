import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

const AuthLayout = ({
  title,
  subtitle,
  children,
  footerText,
  footerLink,
  footerLinkText,
}) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-violet-50 via-white to-purple-100 px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-700 text-white shadow-lg shadow-violet-200">
            <GraduationCap size={28} />
          </div>

          <span className="text-2xl font-extrabold text-gray-900">
            Exam<span className="text-violet-700">Master</span>
          </span>
        </Link>

        <div className="rounded-3xl border border-violet-100 bg-white p-7 shadow-xl shadow-violet-100/60 sm:p-9">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-extrabold text-gray-900">{title}</h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">{subtitle}</p>
          </div>

          {children}
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ExamMaster. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
