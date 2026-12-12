import { Routes, Route } from "react-router-dom";

import PublicLayout from "../components/layout/PublicLayout";
import ProtectedRoute from "../components/auth/ProtectedRoute";

import AdminLayout from "../components/admin/layout/AdminLayout";
import StudentLayout from "../components/student/layout/StudentLayout";

// Public Pages
import Home from "../pages/Home";
import About from "../pages/About";
import AllTests from "../pages/AllTests";
import Categories from "../pages/Categories";
import Leaderboard from "../pages/Leaderboard";
import Contact from "../pages/Contact";

// Authentication Pages
import Register from "../pages/Register";
import Login from "../pages/Login";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";

// Student Pages
import StudentDashboard from "../pages/StudentDashboard";
import StudentTest from "../pages/StudentTest";
import StudentResultDetails from "../pages/StudentResultDetails";
import DailyChallenge from "../pages/DailyChallenge";
import ChallengeHistory from "../components/student/challenges/ChallengeHistory";
import StudentPerformance from "../pages/StudentPerformance";
import StudentNotifications from "../pages/StudentNotifications";
import StudentPayments from "../pages/StudentPayments";
import StudentProfile from "../pages/StudentProfile";
import StudentSettings from "../pages/StudentSettings";

// Admin Pages
import AdminDashboard from "../pages/AdminDashboard";
import AdminPayments from "../pages/AdminPayments";
import AdminDailyChallenges from "../components/admin/challenges/AdminDailyChallenges";
import AdminDailyChallengeList from "../components/admin/challenges/AdminDailyChallengeList";
import AdminEditDailyChallenge from "../components/admin/challenges/AdminEditDailyChallenge";
import AdminNotifications from "../pages/AdminNotifications";
import AdminTestList from "../components/admin/tests/AdminTestList";
import AdminCreateTest from "../pages/AdminCreateTest";
import AdminEditTest from "../pages/AdminEditTest";
import AdminTestPreview from "../pages/AdminTestPreview";
import AdminTestAnalytics from "../pages/AdminTestAnalytics";
import AdminStudents from "../pages/AdminStudents";
import AdminStudentPerformance from "../pages/AdminStudentPerformance";
import AdminAcademicManagement from "../pages/AdminAcademicManagement";
import TestSeriesManagement from "../pages/TestSeriesManagement";

// Academic Browsing Pages
import ExamCategoryBrowser from "../pages/ExamCategoryBrowser";
import PublicTestBrowser from "../pages/PublicTestBrowser";

const AppRoutes = () => {
  return (
    <Routes>
      {/* ================= PUBLIC PAGES ================= */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/tests" element={<AllTests />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/contact" element={<Contact />} />

        {/* Academic Browsing */}
        <Route path="/tests/browse" element={<ExamCategoryBrowser />} />

        <Route path="/tests/all" element={<PublicTestBrowser />} />
      </Route>

      {/* ================= AUTHENTICATION PAGES ================= */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* ================= STUDENT PROTECTED ROUTES ================= */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route path="/student/tests/:testId" element={<StudentTest />} />

        <Route element={<StudentLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />

          <Route
            path="/student/results/:attemptId"
            element={<StudentResultDetails />}
          />

          <Route path="/student/daily-challenge" element={<DailyChallenge />} />

          <Route
            path="/student/daily-challenge/history"
            element={<ChallengeHistory />}
          />

          <Route path="/student/performance" element={<StudentPerformance />} />

          <Route path="/student/profile" element={<StudentProfile />} />

          <Route path="/student/settings" element={<StudentSettings />} />

          <Route
            path="/student/notifications"
            element={<StudentNotifications />}
          />

          <Route path="/student/payments" element={<StudentPayments />} />
        </Route>
      </Route>

      {/* ================= ADMIN PROTECTED ROUTES ================= */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          <Route path="/admin/payments" element={<AdminPayments />} />

          <Route
            path="/admin/daily-challenges"
            element={<AdminDailyChallengeList />}
          />

          <Route
            path="/admin/daily-challenges/create"
            element={<AdminDailyChallenges />}
          />

          <Route
            path="/admin/daily-challenges/edit/:challengeId"
            element={<AdminEditDailyChallenge />}
          />

          <Route path="/admin/tests" element={<AdminTestList />} />

          <Route path="/admin/tests/create" element={<AdminCreateTest />} />

          <Route path="/admin/tests/edit/:testId" element={<AdminEditTest />} />

          <Route
            path="/admin/tests/view/:testId"
            element={<AdminTestPreview />}
          />

          <Route
            path="/admin/academic-management"
            element={<AdminAcademicManagement />}
          />

          <Route path="/admin/test-series" element={<TestSeriesManagement />} />

          <Route
            path="/admin/test-analytics"
            element={<AdminTestAnalytics />}
          />

          <Route path="/admin/notifications" element={<AdminNotifications />} />

          <Route path="/admin/students" element={<AdminStudents />} />

          <Route
            path="/admin/student-performance"
            element={<AdminStudentPerformance />}
          />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
