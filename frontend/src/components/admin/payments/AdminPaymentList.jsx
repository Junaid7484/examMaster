import { useCallback, useEffect, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import {
  Search,
  RefreshCw,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertCircle,
  CalendarDays,
  X,
  User,
  BookOpen,
  Receipt,
  Download,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";

import api from "../../../services/api";

// Payment records store amounts in paise.
const formatAmount = (amount, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0) / 100);
};

// Backend statistics already return revenue in rupees.
const formatRupees = (amount, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Generate a modern PDF receipt for successful payments.
const downloadAdminReceipt = (payment) => {
  try {
    if (!payment || payment.status !== "paid") return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    const student =
      payment.student && typeof payment.student === "object"
        ? payment.student
        : null;

    const test =
      payment.test && typeof payment.test === "object" ? payment.test : null;

    const currency = payment.currency || "INR";
    const amountInRupees = Number(payment.amount || 0) / 100;

    const amount = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInRupees);

    const transactionDate = formatDate(payment.paidAt || payment.createdAt);

    const testName = test?.title || "ExamMaster Test";
    const studentName = student?.name || "Unknown Student";
    const studentEmail = student?.email || "Not available";

    const receiptId = String(payment._id || "Not available");
    const paymentId = payment.razorpayPaymentId || "Not available";
    const orderId = payment.razorpayOrderId || "Not available";

    const purple = [109, 40, 217];
    const dark = [31, 41, 55];
    const gray = [107, 114, 128];
    const lightGray = [243, 244, 246];
    const green = [22, 163, 74];

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, 297, "F");

    doc.setFillColor(...purple);
    doc.rect(0, 0, pageWidth, 53, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("ExamMaster", 18, 22);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(235, 225, 255);
    doc.text("LEARN  •  PRACTICE  •  SUCCEED", 18, 31);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text("PAYMENT RECEIPT", pageWidth - 18, 22, {
      align: "right",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(235, 225, 255);
    doc.text("ADMINISTRATIVE TRANSACTION RECORD", pageWidth - 18, 30, {
      align: "right",
    });

    doc.setTextColor(...gray);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("RECEIPT NUMBER", 18, 67);
    doc.text("PAYMENT DATE", pageWidth - 18, 67, {
      align: "right",
    });

    doc.setTextColor(...dark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(receiptId.slice(-18), 18, 74);
    doc.text(transactionDate, pageWidth - 18, 74, {
      align: "right",
    });

    doc.setFillColor(220, 252, 231);
    doc.roundedRect(18, 84, 174, 12, 3, 3, "F");

    doc.setTextColor(...green);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("PAYMENT SUCCESSFUL", 25, 92);

    doc.setFillColor(248, 245, 255);
    doc.roundedRect(18, 105, 174, 38, 4, 4, "F");

    doc.setTextColor(...gray);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("TOTAL AMOUNT PAID", 27, 117);

    doc.setTextColor(...purple);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(23);
    doc.text(amount, 27, 134);

    doc.setTextColor(...dark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Student Information", 18, 159);

    doc.setDrawColor(229, 231, 235);
    doc.line(18, 164, 192, 164);

    doc.setTextColor(...gray);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Student Name", 20, 174);
    doc.text("Email Address", 20, 185);

    doc.setTextColor(...dark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);

    const nameLines = doc.splitTextToSize(studentName, 105);
    const emailLines = doc.splitTextToSize(studentEmail, 105);

    doc.text(nameLines, 75, 174);
    doc.text(emailLines, 75, 185);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...dark);
    doc.text("Purchase Details", 18, 204);

    doc.setDrawColor(229, 231, 235);
    doc.line(18, 209, 192, 209);

    doc.setFillColor(...lightGray);
    doc.roundedRect(18, 215, 174, 11, 2, 2, "F");

    doc.setTextColor(...gray);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("TEST NAME", 24, 222);
    doc.text("AMOUNT", 186, 222, {
      align: "right",
    });

    doc.setTextColor(...dark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);

    const testLines = doc.splitTextToSize(testName, 105);
    doc.text(testLines, 24, 236);

    doc.text(amount, 186, 236, {
      align: "right",
    });

    doc.setDrawColor(229, 231, 235);
    doc.line(18, 251, 192, 251);

    doc.setTextColor(...gray);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Payment ID: ${paymentId}`, 18, 258);
    doc.text(`Order ID: ${orderId}`, 18, 264);

    doc.setTextColor(...purple);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Thank you for choosing ExamMaster!", pageWidth / 2, 278, {
      align: "center",
    });

    doc.setTextColor(...gray);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(
      "This is a computer-generated receipt and does not require a signature.",
      pageWidth / 2,
      285,
      { align: "center" },
    );

    const pdfBlob = doc.output("blob");

    if (!pdfBlob || pdfBlob.size === 0) {
      throw new Error("PDF generation failed.");
    }

    const safeName = testName.replace(/[^a-z0-9]/gi, "-").toLowerCase();

    const fileName = `ExamMaster-Admin-Receipt-${safeName}.pdf`;

    const pdfUrl = window.URL.createObjectURL(pdfBlob);

    const downloadLink = document.createElement("a");
    downloadLink.href = pdfUrl;
    downloadLink.download = fileName;

    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    window.setTimeout(() => {
      window.URL.revokeObjectURL(pdfUrl);
    }, 1000);
  } catch (error) {
    console.error("Admin payment receipt download error:", error);
    alert("Unable to generate the payment receipt. Please try again.");
  }
};

const statusConfig = {
  paid: {
    label: "Successful",
    icon: CheckCircle2,
    classes: "bg-green-50 text-green-700 border-green-200",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    classes: "bg-red-50 text-red-700 border-red-200",
  },
  created: {
    label: "Pending",
    icon: Clock,
    classes: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

const refundStatusConfig = {
  not_refunded: {
    label: "Not Refunded",
    classes: "bg-gray-100 text-gray-700",
  },
  pending: {
    label: "Refund Pending",
    classes: "bg-amber-100 text-amber-800",
  },
  processed: {
    label: "Refund Processed",
    classes: "bg-green-100 text-green-800",
  },
  failed: {
    label: "Refund Failed",
    classes: "bg-red-100 text-red-800",
  },
};

const SummaryCard = ({ title, value, icon: Icon, color }) => (
  <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
    <div
      className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
    >
      <Icon size={22} />
    </div>

    <p className="mt-4 text-sm font-medium text-gray-500">{title}</p>

    <p className="mt-1 text-2xl font-extrabold text-gray-900">{value}</p>
  </div>
);

const AdminPaymentList = () => {
  const [payments, setPayments] = useState([]);
  const [statistics, setStatistics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const searchTimerRef = useRef(null);

  const [status, setStatus] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    limit: 10,
  });

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Refund state.
  const [refundReason, setRefundReason] = useState("");
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState("");

  // Debounce search input to avoid requesting the API on every keystroke.
  useEffect(() => {
    searchTimerRef.current = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => {
      window.clearTimeout(searchTimerRef.current);
    };
  }, [search]);

  // Fetch payments and statistics independently.
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
        status,
        search: debouncedSearch,
      };

      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [paymentsResult, statisticsResult] = await Promise.allSettled([
        api.get("/payments/admin", { params }),
        api.get("/payments/admin/statistics"),
      ]);

      // Payment records are essential for this page.
      if (paymentsResult.status === "rejected") {
        throw paymentsResult.reason;
      }

      const paymentData =
        paymentsResult.value.data?.data || paymentsResult.value.data;

      setPayments(paymentData.payments || []);

      setPagination(
        paymentData.pagination || {
          total: 0,
          totalPages: 0,
          limit: 10,
        },
      );

      // Statistics failure should not prevent payment records from loading.
      if (statisticsResult.status === "fulfilled") {
        const statisticsData =
          statisticsResult.value.data?.data || statisticsResult.value.data;

        setStatistics(statisticsData.statistics || null);
      } else {
        console.error(
          "Unable to load payment statistics:",
          statisticsResult.reason,
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payment management data.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, debouncedSearch, startDate, endDate]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const viewPaymentDetails = async (paymentId) => {
    try {
      setDetailsLoading(true);
      setRefundReason("");
      setRefundError("");

      setSelectedPayment(null);

      const response = await api.get(`/payments/admin/${paymentId}`);

      const data = response.data?.data || response.data;

      setSelectedPayment(data.payment || null);
    } catch (err) {
      alert(err.response?.data?.message || "Unable to load payment details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Initiate a full Razorpay refund.
  const handleRefund = async () => {
    if (!selectedPayment?._id || refundLoading) return;

    if (selectedPayment.status !== "paid") {
      setRefundError("Only successful payments can be refunded.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to issue a FULL refund for this payment?",
    );

    if (!confirmed) return;

    try {
      setRefundLoading(true);
      setRefundError("");

      const response = await api.post(
        `/payments/admin/${selectedPayment._id}/refund`,
        {
          reason: refundReason.trim(),
        },
      );

      alert(response.data.message || "Refund request submitted.");

      setRefundReason("");

      // Refresh payment details from the backend.
      const updated = await api.get(`/payments/admin/${selectedPayment._id}`);

      const updatedData = updated.data?.data || updated.data;

      setSelectedPayment(updatedData.payment || null);

      // Refresh payment list and statistics.
      await fetchPayments();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to process refund. Check Razorpay dashboard before retrying.";

      setRefundError(message);
      alert(message);

      // Refresh details even after an error because the gateway
      // may have received the request before a network failure.
      try {
        const updated = await api.get(`/payments/admin/${selectedPayment._id}`);

        const updatedData = updated.data?.data || updated.data;

        setSelectedPayment(updatedData.payment || null);
      } catch (refreshError) {
        console.error("Unable to refresh payment after refund:", refreshError);
      }

      await fetchPayments();
    } finally {
      setRefundLoading(false);
    }
  };

  const handleFilterChange = (callback) => {
    setPage(1);
    callback();
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const hasFilters = search || status !== "all" || startDate || endDate;

  const currentRefundStatus = selectedPayment?.refundStatus || "not_refunded";

  const currentRefundConfig =
    refundStatusConfig[currentRefundStatus] || refundStatusConfig.not_refunded;

  const canRefund =
    selectedPayment?.status === "paid" &&
    ["not_refunded", "failed"].includes(currentRefundStatus);

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-700 to-purple-600 p-6 text-white shadow-lg shadow-violet-200 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-violet-100">
              <CreditCard size={19} />
              <span className="text-sm font-semibold">Administration</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Payment Management
            </h1>

            <p className="mt-2 text-sm text-violet-100">
              Monitor transactions, student purchases, and platform revenue.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchPayments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50 disabled:opacity-60"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          title="Total Transactions"
          value={statistics?.totalTransactions ?? 0}
          icon={Receipt}
          color="bg-violet-100 text-violet-700"
        />

        <SummaryCard
          title="Successful Payments"
          value={statistics?.successfulPayments ?? 0}
          icon={CheckCircle2}
          color="bg-green-100 text-green-700"
        />

        <SummaryCard
          title="Failed Payments"
          value={statistics?.failedPayments ?? 0}
          icon={XCircle}
          color="bg-red-100 text-red-700"
        />

        <SummaryCard
          title="Pending Payments"
          value={statistics?.pendingPayments ?? 0}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
        />

        <SummaryCard
          title="Total Revenue"
          value={formatRupees(
            statistics?.totalRevenue ?? 0,
            statistics?.currency || "INR",
          )}
          icon={IndianRupee}
          color="bg-blue-100 text-blue-700"
        />
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search student, email, test, payment ID..."
                value={search}
                onChange={(event) =>
                  handleFilterChange(() => setSearch(event.target.value))
                }
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <select
              value={status}
              onChange={(event) =>
                handleFilterChange(() => setStatus(event.target.value))
              }
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
            >
              <option value="all">All Statuses</option>
              <option value="paid">Successful</option>
              <option value="failed">Failed</option>
              <option value="created">Pending</option>
            </select>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <label className="text-sm font-medium text-gray-500">From</label>

              <input
                type="date"
                value={startDate}
                onChange={(event) =>
                  handleFilterChange(() => setStartDate(event.target.value))
                }
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />

              <label className="text-sm font-medium text-gray-500">To</label>

              <input
                type="date"
                value={endDate}
                onChange={(event) =>
                  handleFilterChange(() => setEndDate(event.target.value))
                }
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
              >
                <X size={16} />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Payment Table */}
      <section className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Transactions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {pagination.total || 0} transactions found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-700" />

            <p className="mt-4 text-sm text-gray-500">
              Loading transactions...
            </p>
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertCircle size={35} className="mx-auto text-red-500" />

            <p className="mt-3 text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchPayments}
              className="mt-4 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              Try Again
            </button>
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard size={38} className="mx-auto text-violet-300" />

            <h3 className="mt-4 font-bold text-gray-900">
              No Transactions Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-violet-50/70">
                  <tr className="text-xs font-bold uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Test</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {payments.map((payment) => {
                    const config =
                      statusConfig[payment.status] || statusConfig.created;

                    const StatusIcon = config.icon;

                    return (
                      <tr
                        key={payment._id}
                        className="transition hover:bg-violet-50/30"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-gray-900">
                            {payment.student?.name || "Unknown Student"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {payment.student?.email || "No email"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[200px] truncate text-sm font-semibold text-gray-800">
                            {payment.test?.title || "Deleted Test"}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {payment.test?.category || "General"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-bold text-gray-900">
                            {formatAmount(payment.amount, payment.currency)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {formatDate(payment.paidAt || payment.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${config.classes}`}
                            >
                              <StatusIcon size={14} />
                              {config.label}
                            </span>

                            {payment.refundStatus &&
                              payment.refundStatus !== "not_refunded" && (
                                <span
                                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                    refundStatusConfig[payment.refundStatus]
                                      ?.classes || "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {refundStatusConfig[payment.refundStatus]
                                    ?.label || payment.refundStatus}
                                </span>
                              )}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => viewPaymentDetails(payment._id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700 transition hover:bg-violet-100"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-4 border-t border-gray-100 p-5 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Showing {pagination.total === 0 ? 0 : (page - 1) * 10 + 1} to{" "}
                {Math.min(page * 10, pagination.total)} of {pagination.total}{" "}
                transactions
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span className="rounded-lg bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700">
                  {page} / {Math.max(1, pagination.totalPages)}
                </span>

                <button
                  type="button"
                  disabled={
                    page >= pagination.totalPages || pagination.totalPages === 0
                  }
                  onClick={() => setPage((previous) => previous + 1)}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Payment Details Modal */}
      {(selectedPayment || detailsLoading) && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!detailsLoading && !refundLoading) {
              setSelectedPayment(null);
              setRefundError("");
              setRefundReason("");
            }
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Transaction Details
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Complete payment information
                </p>
              </div>

              <button
                type="button"
                disabled={detailsLoading || refundLoading}
                onClick={() => {
                  setSelectedPayment(null);
                  setRefundError("");
                  setRefundReason("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="p-12 text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-700" />

                <p className="mt-4 text-sm text-gray-500">Loading details...</p>
              </div>
            ) : selectedPayment ? (
              <div className="space-y-6 p-5">
                <div className="rounded-2xl bg-violet-50 p-5">
                  <p className="text-sm text-gray-500">Transaction Amount</p>

                  <p className="mt-2 text-3xl font-extrabold text-violet-800">
                    {formatAmount(
                      selectedPayment.amount,
                      selectedPayment.currency,
                    )}
                  </p>

                  {(() => {
                    const config =
                      statusConfig[selectedPayment.status] ||
                      statusConfig.created;

                    return (
                      <span
                        className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-bold ${config.classes}`}
                      >
                        {config.label}
                      </span>
                    );
                  })()}
                </div>

                {/* Admin Receipt Download */}
                {selectedPayment.status === "paid" && (
                  <button
                    type="button"
                    onClick={() => downloadAdminReceipt(selectedPayment)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800"
                  >
                    <Download size={17} />
                    Download Payment Receipt
                  </button>
                )}

                {/* Student Information */}
                <div className="space-y-4">
                  <h4 className="font-bold text-gray-900">
                    Student Information
                  </h4>

                  <div className="flex items-start gap-3">
                    <User className="mt-1 text-violet-600" size={18} />

                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {selectedPayment.student?.name || "Unknown Student"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {selectedPayment.student?.email || "No email"}
                      </p>
                    </div>
                  </div>

                  <h4 className="pt-2 font-bold text-gray-900">
                    Test Information
                  </h4>

                  <div className="flex items-start gap-3">
                    <BookOpen className="mt-1 text-violet-600" size={18} />

                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {selectedPayment.test?.title || "Deleted Test"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {selectedPayment.test?.category || "General"}
                      </p>
                    </div>
                  </div>

                  <h4 className="pt-2 font-bold text-gray-900">
                    Gateway Information
                  </h4>

                  <div className="space-y-3 rounded-xl border border-gray-100 p-4">
                    <div>
                      <p className="text-xs text-gray-500">Razorpay Order ID</p>

                      <p className="mt-1 break-all text-sm font-medium text-gray-800">
                        {selectedPayment.razorpayOrderId || "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Razorpay Payment ID
                      </p>

                      <p className="mt-1 break-all text-sm font-medium text-gray-800">
                        {selectedPayment.razorpayPaymentId || "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Transaction Date</p>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-800">
                        <CalendarDays size={15} />
                        {formatDate(
                          selectedPayment.paidAt || selectedPayment.createdAt,
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Record Created</p>

                      <p className="mt-1 text-sm text-gray-800">
                        {formatDate(selectedPayment.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Refund Management */}
                <div className="rounded-2xl border border-violet-100 bg-violet-50/50 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <RotateCcw className="h-5 w-5 text-violet-600" />

                    <h4 className="font-bold text-gray-900">
                      Refund Management
                    </h4>
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-500">Refund Status</p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${currentRefundConfig.classes}`}
                      >
                        {currentRefundConfig.label}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Refund Amount</p>

                      <p className="mt-2 font-bold text-gray-900">
                        {formatAmount(
                          selectedPayment.refundAmount || 0,
                          selectedPayment.currency,
                        )}
                      </p>
                    </div>

                    {selectedPayment.refundId && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-gray-500">
                          Razorpay Refund ID
                        </p>

                        <p className="mt-1 break-all text-sm font-medium text-gray-800">
                          {selectedPayment.refundId}
                        </p>
                      </div>
                    )}

                    {selectedPayment.refundReason && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-gray-500">Refund Reason</p>

                        <p className="mt-1 text-sm text-gray-800">
                          {selectedPayment.refundReason}
                        </p>
                      </div>
                    )}

                    {selectedPayment.refundedAt && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-gray-500">Refund Date</p>

                        <p className="mt-1 text-sm text-gray-800">
                          {formatDate(selectedPayment.refundedAt)}
                        </p>
                      </div>
                    )}
                  </div>

                  {canRefund && (
                    <div className="space-y-3 border-t border-violet-100 pt-4">
                      <label
                        htmlFor="refundReason"
                        className="block text-sm font-semibold text-gray-700"
                      >
                        Refund Reason
                      </label>

                      <textarea
                        id="refundReason"
                        value={refundReason}
                        onChange={(event) =>
                          setRefundReason(event.target.value)
                        }
                        maxLength={500}
                        rows={3}
                        placeholder="Enter the reason for this refund..."
                        disabled={refundLoading}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:opacity-60"
                      />

                      <div className="text-right text-xs text-gray-400">
                        {refundReason.length}/500 characters
                      </div>

                      <button
                        type="button"
                        onClick={handleRefund}
                        disabled={refundLoading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {refundLoading ? (
                          <>
                            <RefreshCw size={17} className="animate-spin" />
                            Processing Refund...
                          </>
                        ) : (
                          <>
                            <RotateCcw size={17} />
                            Process Full Refund
                          </>
                        )}
                      </button>

                      <p className="flex items-start gap-2 text-xs leading-5 text-amber-700">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        This action sends a full refund request to Razorpay.
                        Verify the payment before proceeding.
                      </p>
                    </div>
                  )}

                  {currentRefundStatus === "pending" && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      A refund request is pending. Do not submit another refund
                      while Razorpay is processing it.
                    </div>
                  )}

                  {currentRefundStatus === "processed" && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">
                      This payment has been refunded successfully.
                    </div>
                  )}

                  {refundError && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle size={17} className="mt-0.5 shrink-0" />
                      <span>{refundError}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPaymentList;
