import { useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  Layers,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  X,
  Globe,
  Archive,
} from "lucide-react";

import api from "../services/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

const initialForm = {
  name: "",
  description: "",
  sortOrder: 0,
};

const getList = (response, key) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
};

const getError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong.";

const statusClass = (status) => {
  if (status === "published") return "bg-green-50 text-green-700";
  if (status === "archived") return "bg-gray-100 text-gray-600";
  return "bg-amber-50 text-amber-700";
};

const TestSeriesManagement = () => {
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [series, setSeries] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [form, setForm] = useState(initialForm);
  const [editingSeries, setEditingSeries] = useState(null);

  const [loading, setLoading] = useState({
    categories: false,
    subjects: false,
    series: false,
    saving: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const showSuccess = (message) => {
    setError("");
    setSuccess(message);
  };

  const loadCategories = async () => {
    try {
      setLoading((prev) => ({ ...prev, categories: true }));

      const response = await api.get("/exam-categories/admin");
      setCategories(getList(response, "categories"));
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading((prev) => ({ ...prev, categories: false }));
    }
  };

  const loadSubjects = async (categoryId) => {
    if (!categoryId) {
      setSubjects([]);
      return;
    }

    try {
      setLoading((prev) => ({ ...prev, subjects: true }));

      const response = await api.get("/subjects/admin", {
        params: { examCategory: categoryId },
      });

      setSubjects(
        getList(response, "subjects").filter((item) => item.isActive !== false),
      );
    } catch (err) {
      setError(getError(err));
      setSubjects([]);
    } finally {
      setLoading((prev) => ({ ...prev, subjects: false }));
    }
  };

  const loadSeries = async (categoryId, subjectId) => {
    if (!categoryId || !subjectId) {
      setSeries([]);
      return;
    }

    try {
      setLoading((prev) => ({ ...prev, series: true }));

      const response = await api.get("/test-series/admin", {
        params: {
          examCategory: categoryId,
          subject: subjectId,
        },
      });

      setSeries(getList(response, "series"));
    } catch (err) {
      setError(getError(err));
      setSeries([]);
    } finally {
      setLoading((prev) => ({ ...prev, series: false }));
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    setSelectedSubject("");
    setSubjects([]);
    setSeries([]);

    if (selectedCategory) {
      loadSubjects(selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    setSeries([]);

    if (selectedCategory && selectedSubject) {
      loadSeries(selectedCategory, selectedSubject);
    }
  }, [selectedCategory, selectedSubject]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedCategory || !selectedSubject) {
      setError("Select an exam category and subject first.");
      return;
    }

    if (form.name.trim().length < 2) {
      setError("Enter a valid test series name.");
      return;
    }

    try {
      setLoading((prev) => ({ ...prev, saving: true }));

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        examCategory: selectedCategory,
        subject: selectedSubject,
        sortOrder: Number(form.sortOrder) || 0,
      };

      if (editingSeries) {
        await api.patch(`/test-series/${editingSeries._id}`, payload);
        showSuccess("Test series updated successfully.");
      } else {
        await api.post("/test-series", payload);
        showSuccess("Test series created successfully.");
      }

      setForm(initialForm);
      setEditingSeries(null);

      await loadSeries(selectedCategory, selectedSubject);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading((prev) => ({ ...prev, saving: false }));
    }
  };

  const startEditing = (item) => {
    setEditingSeries(item);

    setForm({
      name: item.name || "",
      description: item.description || "",
      sortOrder: item.sortOrder ?? 0,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditing = () => {
    setEditingSeries(null);
    setForm(initialForm);
  };

  // Publish, return to draft, or archive a series.
  const updateSeriesStatus = async (item, nextStatus) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/test-series/${item._id}`, {
        status: nextStatus,
      });

      await loadSeries(selectedCategory, selectedSubject);

      showSuccess(
        nextStatus === "published"
          ? "Test series published successfully. Students can now see it."
          : nextStatus === "archived"
            ? "Test series archived successfully."
            : "Test series moved to draft successfully.",
      );
    } catch (err) {
      setError(getError(err));
    }
  };

  const toggleActive = async (item) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/test-series/${item._id}`, {
        isActive: !item.isActive,
      });

      await loadSeries(selectedCategory, selectedSubject);

      showSuccess(
        item.isActive
          ? "Test series deactivated successfully."
          : "Test series activated successfully.",
      );
    } catch (err) {
      setError(getError(err));
    }
  };

  const deleteSeries = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/test-series/${item._id}`);

      await loadSeries(selectedCategory, selectedSubject);

      showSuccess("Test series deleted successfully.");
    } catch (err) {
      setError(getError(err));
    }
  };

  const selectedCategoryName =
    categories.find((item) => item._id === selectedCategory)?.name || "";

  const selectedSubjectName =
    subjects.find((item) => item._id === selectedSubject)?.name || "";

  const publishedCount = series.filter(
    (item) => item.status === "published" && item.isActive,
  ).length;

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-800 p-7 text-white shadow-lg sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
              TEST SERIES CONTROL CENTER
            </span>

            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
              Test Series Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">
              Organize chapter-wise test series under each subject. Publish
              series to make them visible to students.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              loadCategories();
              if (selectedCategory) loadSubjects(selectedCategory);
              if (selectedCategory && selectedSubject) {
                loadSeries(selectedCategory, selectedSubject);
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-violet-700 hover:bg-violet-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Exam Categories",
            value: categories.length,
            icon: GraduationCap,
          },
          {
            title: "Available Subjects",
            value: subjects.length,
            icon: BookOpen,
          },
          {
            title: "Published Series",
            value: publishedCount,
            icon: Globe,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-gray-900">
                    {item.value}
                  </p>
                </div>

                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Select Academic Structure
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a category and subject before managing its test series.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Exam Category
            </label>

            <select
              className={inputClass}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Select exam category</option>
              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Subject
            </label>

            <select
              className={inputClass}
              value={selectedSubject}
              disabled={!selectedCategory || loading.subjects}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="">
                {!selectedCategory
                  ? "Select category first"
                  : loading.subjects
                    ? "Loading subjects..."
                    : "Select subject"}
              </option>

              {subjects.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedCategoryName && (
          <p className="mt-4 text-sm text-gray-500">
            Category:{" "}
            <strong className="text-violet-700">{selectedCategoryName}</strong>
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <Layers size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingSeries ? "Edit Test Series" : "Create Test Series"}
            </h2>

            <p className="text-sm text-gray-500">
              {selectedSubjectName
                ? `Create a series under ${selectedSubjectName}.`
                : "Select an exam category and subject first."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Test Series Name *
            </label>

            <input
              required
              maxLength={100}
              className={inputClass}
              placeholder="e.g. Mathematics Complete Test Series"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description
            </label>

            <textarea
              rows={3}
              maxLength={1000}
              className={inputClass}
              placeholder="Describe this test series..."
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Sort Order
            </label>

            <input
              type="number"
              min="0"
              className={inputClass}
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sortOrder: e.target.value,
                }))
              }
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              disabled={!selectedCategory || !selectedSubject || loading.saving}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {loading.saving
                ? "Saving..."
                : editingSeries
                  ? "Update Test Series"
                  : "Create Test Series"}
            </button>

            {editingSeries && (
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
          </div>

          {!selectedSubject && (
            <p className="text-xs text-amber-600">
              Select a subject above before creating a test series.
            </p>
          )}
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Manage Test Series
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {selectedSubjectName
                ? `Test series under ${selectedSubjectName}`
                : "Select a subject to view its test series."}
            </p>
          </div>

          {loading.series && (
            <RefreshCw size={19} className="animate-spin text-violet-600" />
          )}
        </div>

        {!selectedSubject ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Select an exam category and subject to view test series.
          </div>
        ) : series.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen className="mx-auto text-gray-300" size={36} />
            <p className="mt-3 font-semibold text-gray-700">
              No test series found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Create the first test series using the form above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4">Test Series</th>
                  <th className="px-6 py-4">Publication</th>
                  <th className="px-6 py-4">Availability</th>
                  <th className="px-6 py-4">Sort Order</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {series.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">{item.name}</p>

                      {item.description && (
                        <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                          {item.description}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass(item.status)}`}
                      >
                        {item.status || "draft"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {item.sortOrder ?? 0}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        {item.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() =>
                              updateSeriesStatus(item, "published")
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            <Globe size={14} />
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateSeriesStatus(item, "draft")}
                            className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                          >
                            Unpublish
                          </button>
                        )}

                        {item.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => updateSeriesStatus(item, "archived")}
                            title="Archive test series"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                          >
                            <Archive size={15} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          title="Edit test series"
                          className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleActive(item)}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50"
                        >
                          {item.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteSeries(item)}
                          title="Delete test series"
                          className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default TestSeriesManagement;
