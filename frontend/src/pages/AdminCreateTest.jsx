import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ClipboardPlus } from "lucide-react";

import api from "../services/api";
import TestForm from "../components/admin/tests/TestForm";

const AdminCreateTest = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCreateTest = async (formData) => {
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await api.post("/tests", formData);

      const data = response.data?.data || response.data;

      if (!data.success && !data.test && !data._id) {
        throw new Error(data.message || "Test creation failed.");
      }

      setSuccess("Test created successfully!");

      navigate("/admin/tests", {
        replace: true,
        state: {
          successMessage: "Test created successfully!",
        },
      });
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Unable to create test.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link
            to="/admin/tests"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-violet-50 hover:text-violet-700"
            aria-label="Back to tests"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-violet-600">
              <ClipboardPlus size={17} />
              TEST MANAGEMENT
            </div>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Create New Test
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Add test details, configure settings and create questions.
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Test Form */}
        <TestForm
          onSubmit={handleCreateTest}
          submitting={submitting}
          submitLabel="Create Test"
        />
      </div>
    </main>
  );
};

export default AdminCreateTest;
