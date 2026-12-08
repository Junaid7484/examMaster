import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  BookOpen,
  IndianRupee,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import PaymentReceiptButton from "../components/student/payments/PaymentReceiptButton";

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Payment amounts are stored in paise by the backend.
const formatAmount = (amount, currency = "INR") => {
  const amountInRupees = Number(amount || 0) / 100;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amountInRupees);
};

const getStatusDetails = (status) => {
  switch (status) {
    case "paid":
      return {
        label: "Successful",
        icon: CheckCircle2,
        classes: "bg-green-50 text-green-700 border-green-200",
      };

    case "failed":
      return {
        label: "Failed",
        icon: XCircle,
        classes: "bg-red-50 text-red-700 border-red-200",
      };

    default:
      return {
        label: "Pending",
        icon: Clock,
        classes: "bg-amber-50 text-amber-700 border-amber-200",
      };
  }
};

const StudentPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments/my-payments");
      const data = response.data?.data || response.data;

      const paymentList = Array.isArray(data)
        ? data
        : Array.isArray(data?.payments)
          ? data.payments
          : [];

      setPayments(paymentList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your payment history. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const successfulPayments = payments.filter(
    (payment) => payment.status === "paid",
  );

  // Keep the total in paise; formatAmount converts it to rupees.
  const totalSpent = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  );

  const filteredPayments =
    filter === "all"
      ? payments
      : payments.filter((payment) => payment.status === filter);

  return (
    <div className="w-full space-y-8">
      {/* Page Header */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-700 to-purple-600 p-6 text-white shadow-lg shadow-violet-200 sm:p-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-violet-100">
              <Receipt size={19} />
              <span className="text-sm font-semibold">Student Account</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              My Payments
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
              View your test purchases, transaction details, and payment status
              in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchPayments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50 disabled:opacity-60 sm:self-center"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Receipt size={23} />
          </div>

          <p className="mt-4 text-sm font-medium text-gray-500">
            Total Transactions
          </p>

          <p className="mt-1 text-3xl font-extrabold text-gray-900">
            {payments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
            <CheckCircle2 size={23} />
          </div>

          <p className="mt-4 text-sm font-medium text-gray-500">
            Successful Payments
          </p>

          <p className="mt-1 text-3xl font-extrabold text-gray-900">
            {successfulPayments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <IndianRupee size={23} />
          </div>

          <p className="mt-4 text-sm font-medium text-gray-500">
            Total Amount Spent
          </p>

          <p className="mt-1 text-3xl font-extrabold text-gray-900">
            {formatAmount(totalSpent)}
          </p>
        </div>
      </section>

      {/* Payment History */}
      <section className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Transaction History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              All your test purchase transactions.
            </p>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          >
            <option value="all">All Payments</option>
            <option value="paid">Successful</option>
            <option value="failed">Failed</option>
            <option value="created">Pending</option>
          </select>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-700" />

            <p className="mt-4 text-sm font-medium text-gray-500">
              Loading payment history...
            </p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <AlertCircle size={35} className="mx-auto text-red-500" />

            <p className="mt-3 text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchPayments}
              className="mt-4 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
            >
              Try Again
            </button>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <CreditCard size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              {payments.length === 0
                ? "No Payments Yet"
                : "No Matching Payments"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              {payments.length === 0
                ? "Your test purchases and transaction details will appear here."
                : "Try selecting a different payment status filter."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredPayments.map((payment) => {
              const status = getStatusDetails(payment.status);
              const StatusIcon = status.icon;

              const test =
                payment.test && typeof payment.test === "object"
                  ? payment.test
                  : null;

              return (
                <div
                  key={payment._id}
                  className="p-5 transition hover:bg-violet-50/30 sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                        <BookOpen size={22} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-gray-900">
                          {test?.title || "ExamMaster Test"}
                        </h3>

                        <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                          <CalendarDays size={14} />
                          {formatDate(payment.paidAt || payment.createdAt)}
                        </p>

                        <p className="mt-2 break-all text-xs text-gray-400">
                          Payment ID:{" "}
                          {payment.razorpayPaymentId || "Not available"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
                      <div>
                        <p className="text-xs text-gray-500">Amount Paid</p>

                        <p className="mt-1 text-lg font-extrabold text-gray-900">
                          {formatAmount(payment.amount, payment.currency)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${status.classes}`}
                      >
                        <StatusIcon size={14} />
                        {status.label}
                      </span>

                      <PaymentReceiptButton payment={payment} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default StudentPayments;
