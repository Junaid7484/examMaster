import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  BarChart3,
  CreditCard,
  Bell,
  Trophy,
  PlusCircle,
  ArrowRight,
  Globe,
  Users,
  IndianRupee,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

// --------------------------------------------------
// MANAGEMENT CARDS
// --------------------------------------------------

const managementCards = [
  {
    title: "Create Daily Challenge",
    description: "Create and publish new daily challenges for students.",
    icon: PlusCircle,
    link: "/admin/daily-challenges/create",
    color: "from-violet-500 to-purple-600",
  },
  {
    title: "Manage Daily Challenges",
    description: "View, edit, and manage all daily challenges.",
    icon: CalendarDays,
    link: "/admin/daily-challenges",
    color: "from-blue-500 to-indigo-600",
  },
  {
    title: "Manage Tests",
    description: "Create tests, update questions, and manage publication.",
    icon: ClipboardList,
    link: "/admin/tests",
    color: "from-emerald-500 to-teal-600",
  },
  {
    title: "Test Analytics",
    description: "Review test performance and student results.",
    icon: BarChart3,
    link: "/admin/test-analytics",
    color: "from-orange-500 to-amber-600",
  },
  {
    title: "Payment Management",
    description: "Manage transactions, payments, and refunds.",
    icon: CreditCard,
    link: "/admin/payments",
    color: "from-pink-500 to-rose-600",
  },
  {
    title: "Notifications",
    description: "Send announcements and manage notifications.",
    icon: Bell,
    link: "/admin/notifications",
    color: "from-cyan-500 to-blue-600",
  },
];

// --------------------------------------------------
// QUICK ACTIONS
// --------------------------------------------------

const quickActions = [
  {
    title: "Create a Test",
    description: "Add a new examination",
    icon: PlusCircle,
    link: "/admin/tests/create",
  },
  {
    title: "Create Challenge",
    description: "Publish a daily challenge",
    icon: CalendarDays,
    link: "/admin/daily-challenges/create",
  },
  {
    title: "View Leaderboard",
    description: "See student rankings",
    icon: Trophy,
    link: "/leaderboard",
  },
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

// --------------------------------------------------
// ADMIN DASHBOARD
// --------------------------------------------------

const AdminDashboard = () => {
  const [testStats, setTestStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [topStudents, setTopStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [error, setError] = useState("");

  // ------------------------------------------------
  // FETCH DASHBOARD STATISTICS
  // ------------------------------------------------

  const fetchDashboardStats = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        api.get("/tests/admin/statistics"),
        api.get("/payments/admin/statistics"),
      ]);

      const testResult = results[0];
      const paymentResult = results[1];

      if (testResult.status === "fulfilled") {
        setTestStats(testResult.value.data?.data || null);
      } else {
        setTestStats(null);
      }

      if (paymentResult.status === "fulfilled") {
        setPaymentStats(paymentResult.value.data?.statistics || null);
      } else {
        setPaymentStats(null);
      }

      if (
        testResult.status === "rejected" &&
        paymentResult.status === "rejected"
      ) {
        setError("Unable to load dashboard statistics. Please try again.");
      } else if (
        testResult.status === "rejected" ||
        paymentResult.status === "rejected"
      ) {
        setError("Some dashboard statistics could not be loaded.");
      }
    } catch (err) {
      console.error("Dashboard Statistics Error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  // ------------------------------------------------
  // FETCH TOP 5 STUDENTS
  // ------------------------------------------------

  const fetchTopStudents = useCallback(async () => {
    setLeaderboardLoading(true);

    try {
      const response = await api.get("/attempts/leaderboard");

      const students = response.data?.data?.students || [];

      setTopStudents(students.slice(0, 5));
    } catch (err) {
      console.error("Top Students Error:", err);
      setTopStudents([]);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  // ------------------------------------------------
  // INITIAL DATA LOADING
  // ------------------------------------------------

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  useEffect(() => {
    fetchTopStudents();
  }, [fetchTopStudents]);

  // ------------------------------------------------
  // MAIN STATISTICS
  // ------------------------------------------------

  const statsCards = [
    {
      title: "Total Tests",
      value: testStats?.totalTests ?? 0,
      subtitle: `${testStats?.publishedTests ?? 0} published`,
      icon: ClipboardList,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Published Tests",
      value: testStats?.publishedTests ?? 0,
      subtitle: `${testStats?.draftTests ?? 0} drafts`,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Successful Payments",
      value: paymentStats?.successfulPayments ?? 0,
      subtitle: `${paymentStats?.totalTransactions ?? 0} total transactions`,
      icon: CreditCard,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(paymentStats?.totalRevenue ?? 0),
      subtitle: `${paymentStats?.pendingPayments ?? 0} pending payments`,
      icon: IndianRupee,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // ------------------------------------------------
  // ADDITIONAL STATISTICS
  // ------------------------------------------------

  const additionalStats = [
    {
      title: "Total Students",
      value: testStats?.totalStudents ?? 0,
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Active Students",
      value: testStats?.activeStudents ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Draft Tests",
      value: testStats?.draftTests ?? 0,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Failed Payments",
      value: paymentStats?.failedPayments ?? 0,
      icon: CreditCard,
      color: "bg-pink-50 text-pink-600",
    },
    {
      title: "Paid Tests",
      value: testStats?.paidTests ?? 0,
      icon: IndianRupee,
      color: "bg-cyan-50 text-cyan-600",
    },
  ];

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <div className="space-y-8">
      {/* WELCOME BANNER */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-800 p-6 text-white shadow-xl sm:p-8 lg:p-10">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-violet-100">
            ADMIN CONTROL CENTER
          </span>

          <h1 className="mt-5 text-2xl font-bold sm:text-3xl lg:text-4xl">
            Welcome to ExamMaster Admin Panel
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-violet-100 sm:text-base">
            Monitor your platform, manage examinations, track revenue, and
            control student activities from one place.
          </p>

          <Link
            to="/admin/tests"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
          >
            Manage Tests
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-white/5" />
      </section>

      {/* PLATFORM OVERVIEW */}

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Platform Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Live statistics from your ExamMaster database.
            </p>
          </div>

          <button
            onClick={fetchDashboardStats}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-violet-300 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <AlertCircle size={19} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statsCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  {loading && (
                    <RefreshCw
                      size={15}
                      className="animate-spin text-gray-400"
                    />
                  )}
                </div>

                <p className="mt-5 text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 break-words text-2xl font-bold text-gray-900">
                  {loading ? "..." : stat.value}
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  {loading ? "Loading statistics..." : stat.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* MORE PLATFORM INSIGHTS */}

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            More Platform Insights
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Additional information about students, tests, and payments.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {additionalStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">{stat.title}</p>

                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {loading ? "..." : stat.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TOP PERFORMERS */}

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="text-amber-500" size={22} />

              <h2 className="text-xl font-bold text-gray-900">
                Top Performers
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Your platform's highest-ranked students.
            </p>
          </div>

          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
          >
            View Leaderboard
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="divide-y divide-gray-100">
          {leaderboardLoading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Loading top performers...
            </div>
          ) : topStudents.length === 0 ? (
            <div className="p-8 text-center">
              <Trophy className="mx-auto mb-3 text-gray-300" size={32} />

              <p className="font-semibold text-gray-700">
                No leaderboard data available
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Student rankings will appear here when available.
              </p>
            </div>
          ) : (
            topStudents.map((student, index) => (
              <div
                key={student.id || student._id || index}
                className="flex flex-wrap items-center justify-between gap-4 p-4 transition hover:bg-gray-50 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                      index === 0
                        ? "bg-amber-100 text-amber-700"
                        : index === 1
                          ? "bg-gray-200 text-gray-700"
                          : index === 2
                            ? "bg-orange-100 text-orange-700"
                            : "bg-violet-50 text-violet-700"
                    }`}
                  >
                    #{student.rank || index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">
                      {student.name || "Student"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {student.totalAttempts || 0} completed attempts
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-violet-700">
                    {Number(student.score || 0).toFixed(1)}%
                  </p>

                  <p className="text-xs text-gray-500">Average Score</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* PLATFORM MANAGEMENT */}

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Platform Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Access and manage the main areas of your platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {managementCards.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.link}
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg sm:p-6"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-white shadow-md`}
                  >
                    <Icon size={23} />
                  </div>

                  <ArrowRight
                    size={19}
                    className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-violet-600"
                  />
                </div>

                <h3 className="mt-5 text-base font-bold text-gray-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {item.description}
                </p>

                <span className="mt-4 inline-block text-sm font-semibold text-violet-600">
                  Open section
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* QUICK ACTIONS */}

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Quickly access frequently used admin features.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.link}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:shadow-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Icon size={21} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-gray-900">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {action.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FOOTER NOTE */}

      <div className="rounded-2xl border border-violet-100 bg-violet-50 p-5">
        <div className="flex items-start gap-3">
          <Users className="mt-0.5 shrink-0 text-violet-600" size={21} />

          <div>
            <h3 className="text-sm font-bold text-violet-900">
              Your platform, one control center
            </h3>

            <p className="mt-1 text-sm leading-6 text-violet-700">
              Use the sidebar to navigate between admin sections. Your admin
              layout remains visible while you manage your platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
