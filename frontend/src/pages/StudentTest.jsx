import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../services/api";

import TestInstructions from "../components/student/tests/TestInstructions";
import TestTaking from "../components/student/tests/TestTaking";
import TestResult from "../components/student/tests/TestResult";

// Load Razorpay Checkout securely from its official hosted script.
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const StudentTest = () => {
  const { testId } = useParams();

  const [test, setTest] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [paymentRequired, setPaymentRequired] = useState(false);
  const [error, setError] = useState("");

  // Fetch test details.
  useEffect(() => {
    const fetchTest = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/tests/${testId}`);
        const data = response.data?.data || response.data;

        setTest(data.test || data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load this test. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (testId) fetchTest();
  }, [testId]);

  // Start examination.
  const handleStartTest = async () => {
    try {
      setStarting(true);
      setError("");

      const response = await api.post(`/attempts/start/${testId}`, {});
      const data = response.data?.data || response.data;

      if (!data.attemptId || !Array.isArray(data.questions)) {
        throw new Error("Invalid test attempt response from server.");
      }

      setPaymentRequired(false);
      setAttempt(data);
    } catch (err) {
      if (err.response?.data?.paymentRequired) {
        setPaymentRequired(true);
        setError("");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to start the test.",
        );
      }
    } finally {
      setStarting(false);
    }
  };

  // Create Razorpay order and open checkout.
  const handleBuyTest = async () => {
    if (!test || paymentLoading) return;

    try {
      setPaymentLoading(true);
      setError("");

      // Load Razorpay Checkout.
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load the payment gateway. Please check your internet connection.",
        );
      }

      // Create payment order on the backend.
      const orderResponse = await api.post(
        `/payments/create-order/${testId}`,
        {},
      );

      const orderData = orderResponse.data?.data || orderResponse.data;

      if (!orderData.orderId || !orderData.keyId) {
        throw new Error("Invalid payment order received from server.");
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "ExamMaster",
        description: `Payment for ${test.title}`,
        order_id: orderData.orderId,

        handler: async (paymentResponse) => {
          try {
            setPaymentLoading(true);
            setError("");

            // Verify payment on the backend.
            await api.post("/payments/verify", {
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            // Payment is verified. Now start the examination.
            setPaymentRequired(false);
            await handleStartTest();
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "Payment verification failed. Please contact support if money was deducted.",
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
          },
        },

        theme: {
          color: "#6D28D9",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setError(
          response.error?.description || "Payment failed. Please try again.",
        );
        setPaymentLoading(false);
      });

      razorpay.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to initiate payment. Please try again.",
      );
      setPaymentLoading(false);
    }
  };

  // Submit examination.
  const handleSubmitTest = useCallback(
    async (answers) => {
      if (!attempt?.attemptId || submitting) return;

      try {
        setSubmitting(true);
        setError("");

        const formattedAnswers = Object.entries(answers).map(
          ([questionId, selectedOption]) => ({
            questionId,
            selectedOption,
          }),
        );

        const response = await api.post(
          `/attempts/submit/${attempt.attemptId}`,
          {
            answers: formattedAnswers,
          },
        );

        const data = response.data?.data || response.data;

        if (!data.result) {
          throw new Error("Result data was not received from the server.");
        }

        setResult(data.result);
        setAttempt(null);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to submit your test. Please try again.",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [attempt, submitting],
  );

  // Loading screen.
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-200 border-t-violet-700" />
          <p className="mt-4 text-sm font-semibold text-gray-500">
            Loading your examination...
          </p>
        </div>
      </div>
    );
  }

  // Error screen.
  if (error && !test) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Unable to Load Test
          </h2>
          <p className="mt-3 text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!test) return null;

  return (
    <div>
      {error && (
        <div className="mx-auto mt-4 max-w-5xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!attempt && !result && (
        <TestInstructions
          test={test}
          onStart={handleStartTest}
          loading={starting}
          paymentRequired={paymentRequired}
          onBuy={handleBuyTest}
          paymentLoading={paymentLoading}
        />
      )}

      {attempt && !result && (
        <TestTaking
          test={test}
          attempt={attempt}
          onSubmit={handleSubmitTest}
          submitting={submitting}
        />
      )}

      {result && <TestResult test={test} result={result} />}
    </div>
  );
};

export default StudentTest;
