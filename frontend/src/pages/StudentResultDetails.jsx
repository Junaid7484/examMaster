import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import api from "../services/api";
import TestResult from "../components/student/tests/TestResult";

const StudentResultDetails = () => {
  const { attemptId } = useParams();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/attempts/${attemptId}`);
        const data = response.data?.data || response.data;

        if (!data.result) {
          throw new Error("Result data is unavailable.");
        }

        setResult(data.result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load examination result.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (attemptId) {
      fetchResult();
    }
  }, [attemptId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-700" />

          <p className="mt-3 text-sm text-gray-500">
            Loading examination result...
          </p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="mx-auto w-full max-w-xl py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Result Not Available
        </h2>

        <p className="mt-3 text-sm text-red-600">
          {error || "No result was found."}
        </p>

        <Link
          to="/student/dashboard"
          className="mt-6 inline-flex rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white transition hover:bg-violet-800"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <TestResult test={result.test} result={result} />
    </div>
  );
};

export default StudentResultDetails;
