import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardEdit,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import TestForm from "../components/admin/tests/TestForm";

const AdminEditTest = () => {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState(null);
  const [editRestrictions, setEditRestrictions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchTest = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/tests/admin/${testId}`);
      const data = response.data?.data || response.data;

      const testData = data.test || data;

      if (!testData?._id) {
        throw new Error("Test details could not be found.");
      }

      setTest(testData);
      setEditRestrictions(data.editRestrictions || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load test details.",
      );
    } finally {
      setLoading(false);
    }
  }, [testId]);

  useEffect(() => {
    fetchTest();
  }, [fetchTest]);

  const handleUpdateTest = async (formData) => {
    try {
      setSubmitting(true);
      setError("");

      await api.patch(`/tests/${testId}`, formData);

      navigate("/admin/tests", {
        replace: true,
        state: {
          successMessage: "Test updated successfully!",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update test. Please try again.",
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-gray-50 text-violet-600">
        <LoaderCircle size={25} className="animate-spin" />
        Loading test details...
      </div>
    );
  }

  if (error && !test) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-sm">
          <AlertCircle size={40} className="mx-auto text-red-500" />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Unable to load test
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            type="button"
            onClick={fetchTest}
            className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
          >
            Try Again
          </button>

          <Link
            to="/admin/tests"
            className="mt-4 block text-sm font-semibold text-violet-600"
          >
            Back to Manage Tests
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            to="/admin/tests"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-violet-50 hover:text-violet-700"
            aria-label="Back to tests"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-violet-600">
              <ClipboardEdit size={17} />
              TEST MANAGEMENT
            </div>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">Edit Test</h1>

            <p className="mt-2 text-sm text-gray-500">
              Update test information, questions and examination settings.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {test && (
          <TestForm
            key={test._id}
            initialData={test}
            editRestrictions={editRestrictions}
            onSubmit={handleUpdateTest}
            submitting={submitting}
            submitLabel="Save Changes"
          />
        )}
      </div>
    </main>
  );
};

export default AdminEditTest;
