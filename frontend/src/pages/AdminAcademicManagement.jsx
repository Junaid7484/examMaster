import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  RefreshCw,
  Trash2,
  Pencil,
  Layers,
  GraduationCap,
  BookMarked,
  CheckCircle2,
  AlertCircle,
  X,
  ClipboardList,
} from "lucide-react";

import api from "../services/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

const initialCategory = {
  name: "",
  categoryType: "school",
  classLevel: "",
  description: "",
  sortOrder: 0,
};

const initialSubject = {
  name: "",
  description: "",
  sortOrder: 0,
};

const initialSeries = {
  name: "",
  seriesType: "chapter-wise",
  description: "",
  status: "draft",
  sortOrder: 0,
};

const initialChapter = {
  name: "",
  chapterNumber: "",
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

const AdminAcademicManagement = () => {
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [series, setSeries] = useState([]);
  const [chapters, setChapters] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [categoryForm, setCategoryForm] = useState(initialCategory);
  const [subjectForm, setSubjectForm] = useState(initialSubject);
  const [seriesForm, setSeriesForm] = useState(initialSeries);
  const [chapterForm, setChapterForm] = useState(initialChapter);

  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingSeries, setEditingSeries] = useState(null);
  const [editingChapter, setEditingChapter] = useState(null);

  const [loading, setLoading] = useState({
    categories: false,
    subjects: false,
    series: false,
    chapters: false,
    saving: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const showSuccess = (message) => {
    setError("");
    setSuccess(message);
  };

  const loadCategories = useCallback(async () => {
    try {
      setLoading((previous) => ({ ...previous, categories: true }));

      const response = await api.get("/exam-categories/admin");
      const list = getList(response, "categories");

      setCategories(list);

      if (
        selectedCategory &&
        !list.some((item) => item._id === selectedCategory)
      ) {
        setSelectedCategory("");
        setSelectedSubject("");
      }
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading((previous) => ({ ...previous, categories: false }));
    }
  }, [selectedCategory]);

  const loadSubjects = useCallback(async (categoryId) => {
    if (!categoryId) {
      setSubjects([]);
      return;
    }

    try {
      setLoading((previous) => ({ ...previous, subjects: true }));

      const response = await api.get("/subjects/admin", {
        params: { examCategory: categoryId },
      });

      setSubjects(getList(response, "subjects"));
    } catch (err) {
      setError(getError(err));
      setSubjects([]);
    } finally {
      setLoading((previous) => ({ ...previous, subjects: false }));
    }
  }, []);

  const loadSeries = useCallback(async (subjectId) => {
    if (!subjectId) {
      setSeries([]);
      return;
    }

    try {
      setLoading((previous) => ({ ...previous, series: true }));

      const response = await api.get("/test-series/admin", {
        params: { subject: subjectId },
      });

      setSeries(getList(response, "series"));
    } catch (err) {
      setError(getError(err));
      setSeries([]);
    } finally {
      setLoading((previous) => ({ ...previous, series: false }));
    }
  }, []);

  const loadChapters = useCallback(async (categoryId, subjectId) => {
    if (!categoryId || !subjectId) {
      setChapters([]);
      return;
    }

    try {
      setLoading((previous) => ({ ...previous, chapters: true }));

      const response = await api.get("/chapters/admin", {
        params: {
          examCategory: categoryId,
          subject: subjectId,
        },
      });

      setChapters(getList(response, "chapters"));
    } catch (err) {
      setError(getError(err));
      setChapters([]);
    } finally {
      setLoading((previous) => ({ ...previous, chapters: false }));
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    setSelectedSubject("");
    setSubjects([]);
    setSeries([]);
    setChapters([]);

    if (selectedCategory) {
      loadSubjects(selectedCategory);
    }
  }, [selectedCategory, loadSubjects]);

  useEffect(() => {
    setSeries([]);
    setChapters([]);

    if (selectedSubject) {
      loadSeries(selectedSubject);
      loadChapters(selectedCategory, selectedSubject);
    }
  }, [selectedCategory, selectedSubject, loadSeries, loadChapters]);

  const refreshAll = () => {
    loadCategories();

    if (selectedCategory) {
      loadSubjects(selectedCategory);
    }

    if (selectedSubject) {
      loadSeries(selectedSubject);
      loadChapters(selectedCategory, selectedSubject);
    }
  };

  const runSave = async (callback) => {
    try {
      setError("");
      setSuccess("");
      setLoading((previous) => ({ ...previous, saving: true }));
      await callback();
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading((previous) => ({ ...previous, saving: false }));
    }
  };

  // CATEGORY MANAGEMENT

  const handleCategorySubmit = async (event) => {
    event.preventDefault();

    if (categoryForm.name.trim().length < 2) {
      setError("Enter a valid category name.");
      return;
    }

    if (
      categoryForm.categoryType === "school" &&
      !categoryForm.classLevel.trim()
    ) {
      setError("Enter the class level for a school category.");
      return;
    }

    await runSave(async () => {
      const payload = {
        ...categoryForm,
        name: categoryForm.name.trim(),
        classLevel:
          categoryForm.categoryType === "school"
            ? categoryForm.classLevel.trim()
            : null,
        sortOrder: Number(categoryForm.sortOrder) || 0,
      };

      if (editingCategory) {
        await api.patch(`/exam-categories/${editingCategory._id}`, payload);
        showSuccess("Exam category updated successfully.");
      } else {
        await api.post("/exam-categories", payload);
        showSuccess("Exam category created successfully.");
      }

      setCategoryForm(initialCategory);
      setEditingCategory(null);
      await loadCategories();
    });
  };

  const editCategory = (category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name || "",
      categoryType: category.categoryType || "school",
      classLevel: category.classLevel || "",
      description: category.description || "",
      sortOrder: category.sortOrder ?? 0,
    });
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;

    await runSave(async () => {
      await api.delete(`/exam-categories/${category._id}`);
      if (selectedCategory === category._id) {
        setSelectedCategory("");
        setSelectedSubject("");
      }
      await loadCategories();
      showSuccess("Category deleted successfully.");
    });
  };

  // SUBJECT MANAGEMENT

  const handleSubjectSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCategory) {
      setError("Select an exam category first.");
      return;
    }

    if (subjectForm.name.trim().length < 2) {
      setError("Enter a valid subject name.");
      return;
    }

    await runSave(async () => {
      const payload = {
        name: subjectForm.name.trim(),
        description: subjectForm.description.trim(),
        examCategory: selectedCategory,
        sortOrder: Number(subjectForm.sortOrder) || 0,
      };

      if (editingSubject) {
        await api.patch(`/subjects/${editingSubject._id}`, payload);
        showSuccess("Subject updated successfully.");
      } else {
        await api.post("/subjects", payload);
        showSuccess("Subject created successfully.");
      }

      setSubjectForm(initialSubject);
      setEditingSubject(null);
      await loadSubjects(selectedCategory);
    });
  };

  const editSubject = (subject) => {
    setEditingSubject(subject);
    setSubjectForm({
      name: subject.name || "",
      description: subject.description || "",
      sortOrder: subject.sortOrder ?? 0,
    });
  };

  const deleteSubject = async (subject) => {
    if (!window.confirm(`Delete "${subject.name}"?`)) return;

    await runSave(async () => {
      await api.delete(`/subjects/${subject._id}`);

      if (selectedSubject === subject._id) {
        setSelectedSubject("");
      }

      await loadSubjects(selectedCategory);
      showSuccess("Subject deleted successfully.");
    });
  };

  // TEST SERIES MANAGEMENT

  const handleSeriesSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCategory || !selectedSubject) {
      setError("Select an exam category and subject first.");
      return;
    }

    if (seriesForm.name.trim().length < 2) {
      setError("Enter a valid test series name.");
      return;
    }

    await runSave(async () => {
      const payload = {
        name: seriesForm.name.trim(),
        description: seriesForm.description.trim(),
        examCategory: selectedCategory,
        subject: selectedSubject,
        seriesType: seriesForm.seriesType,
        status: seriesForm.status,
        sortOrder: Number(seriesForm.sortOrder) || 0,
      };

      if (editingSeries) {
        await api.patch(`/test-series/${editingSeries._id}`, payload);
        showSuccess("Test series updated successfully.");
      } else {
        await api.post("/test-series", payload);
        showSuccess("Test series created successfully.");
      }

      setSeriesForm(initialSeries);
      setEditingSeries(null);
      await loadSeries(selectedSubject);
    });
  };

  const editSeries = (item) => {
    setEditingSeries(item);
    setSeriesForm({
      name: item.name || "",
      seriesType: item.seriesType || "chapter-wise",
      description: item.description || "",
      status: item.status || "draft",
      sortOrder: item.sortOrder ?? 0,
    });
  };

  const deleteSeries = async (item) => {
    if (!window.confirm(`Delete test series "${item.name}"?`)) return;

    await runSave(async () => {
      await api.delete(`/test-series/${item._id}`);
      await loadSeries(selectedSubject);
      showSuccess("Test series deleted successfully.");
    });
  };

  const toggleSeriesStatus = async (item) => {
    await runSave(async () => {
      const nextStatus = item.status === "published" ? "draft" : "published";

      await api.patch(`/test-series/${item._id}`, {
        status: nextStatus,
      });

      await loadSeries(selectedSubject);
      showSuccess(`Test series ${nextStatus} successfully.`);
    });
  };

  // CHAPTER MANAGEMENT

  const handleChapterSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCategory || !selectedSubject) {
      setError("Select an exam category and subject first.");
      return;
    }

    if (chapterForm.name.trim().length < 2) {
      setError("Enter a valid chapter name.");
      return;
    }

    await runSave(async () => {
      const payload = {
        name: chapterForm.name.trim(),
        description: chapterForm.description.trim(),
        examCategory: selectedCategory,
        subject: selectedSubject,
        chapterNumber:
          chapterForm.chapterNumber === ""
            ? null
            : Number(chapterForm.chapterNumber),
        sortOrder: Number(chapterForm.sortOrder) || 0,
      };

      if (editingChapter) {
        await api.patch(`/chapters/${editingChapter._id}`, payload);
        showSuccess("Chapter updated successfully.");
      } else {
        await api.post("/chapters", payload);
        showSuccess("Chapter created successfully.");
      }

      setChapterForm(initialChapter);
      setEditingChapter(null);
      await loadChapters(selectedCategory, selectedSubject);
    });
  };

  const editChapter = (chapter) => {
    setEditingChapter(chapter);
    setChapterForm({
      name: chapter.name || "",
      chapterNumber: chapter.chapterNumber ?? "",
      description: chapter.description || "",
      sortOrder: chapter.sortOrder ?? 0,
    });
  };

  const toggleChapterStatus = async (chapter) => {
    await runSave(async () => {
      await api.patch(`/chapters/${chapter._id}`, {
        isActive: !chapter.isActive,
      });

      await loadChapters(selectedCategory, selectedSubject);

      showSuccess(
        chapter.isActive
          ? "Chapter deactivated successfully."
          : "Chapter activated successfully.",
      );
    });
  };

  const deleteChapter = async (chapter) => {
    if (!window.confirm(`Delete chapter "${chapter.name}"?`)) return;

    await runSave(async () => {
      await api.delete(`/chapters/${chapter._id}`);
      await loadChapters(selectedCategory, selectedSubject);
      showSuccess("Chapter deleted successfully.");
    });
  };

  const cancelEdit = (type) => {
    if (type === "category") {
      setEditingCategory(null);
      setCategoryForm(initialCategory);
    }

    if (type === "subject") {
      setEditingSubject(null);
      setSubjectForm(initialSubject);
    }

    if (type === "series") {
      setEditingSeries(null);
      setSeriesForm(initialSeries);
    }

    if (type === "chapter") {
      setEditingChapter(null);
      setChapterForm(initialChapter);
    }
  };

  const selectedCategoryName =
    categories.find((item) => item._id === selectedCategory)?.name || "";

  const selectedSubjectName =
    subjects.find((item) => item._id === selectedSubject)?.name || "";

  const stats = [
    {
      title: "Exam Categories",
      value: categories.length,
      icon: GraduationCap,
    },
    {
      title: "Subjects",
      value: subjects.length,
      icon: BookMarked,
    },
    {
      title: "Test Series",
      value: series.length,
      icon: ClipboardList,
    },
    {
      title: "Chapters",
      value: chapters.length,
      icon: Layers,
    },
  ];

  const sectionClass =
    "rounded-2xl border border-gray-100 bg-white p-6 shadow-sm";

  const headingClass = "mb-5 flex items-center gap-3";

  const buttonClass =
    "inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-800 p-7 text-white shadow-lg sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
              ACADEMIC CONTROL CENTER
            </span>

            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
              Academic Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">
              Manage exam categories, subjects, test series and chapters from
              one place.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-violet-700 hover:bg-violet-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </section>

      {/* ALERTS */}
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

      {/* STATISTICS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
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

      {/* CATEGORY FORM */}
      <section className={sectionClass}>
        <div className={headingClass}>
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <GraduationCap size={23} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingCategory ? "Edit Exam Category" : "Create Exam Category"}
            </h2>
            <p className="text-sm text-gray-500">
              Add school classes or competitive examination categories.
            </p>
          </div>
        </div>

        <form onSubmit={handleCategorySubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category Name *
              </label>
              <input
                required
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Class 10, NEET, JEE"
                value={categoryForm.name}
                onChange={(e) =>
                  setCategoryForm({ ...categoryForm, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category Type *
              </label>
              <select
                className={inputClass}
                value={categoryForm.categoryType}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    categoryType: e.target.value,
                    classLevel: "",
                  })
                }
              >
                <option value="school">School</option>
                <option value="competitive">Competitive Exam</option>
              </select>
            </div>

            {categoryForm.categoryType === "school" && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Class Level *
                </label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. 10"
                  value={categoryForm.classLevel}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      classLevel: e.target.value,
                    })
                  }
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Sort Order
              </label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={categoryForm.sortOrder}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    sortOrder: e.target.value,
                  })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Description
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                className={inputClass}
                placeholder="Describe this category..."
                value={categoryForm.description}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    description: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button disabled={loading.saving} className={buttonClass}>
              <Plus size={18} />
              {loading.saving
                ? "Saving..."
                : editingCategory
                  ? "Update Category"
                  : "Create Category"}
            </button>

            {editingCategory && (
              <button
                type="button"
                onClick={() => cancelEdit("category")}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* CATEGORY LIST */}
      <section className={sectionClass}>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Manage Exam Categories
            </h2>
            <p className="text-sm text-gray-500">
              Edit or delete existing categories.
            </p>
          </div>
          {loading.categories && (
            <RefreshCw size={18} className="animate-spin text-violet-600" />
          )}
        </div>

        {categories.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No exam categories found.
          </p>
        ) : (
          <div className="space-y-3">
            {categories.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
              >
                <div>
                  <p className="font-semibold text-gray-900">{item.name}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.categoryType === "school"
                      ? `School · Class ${item.classLevel || ""}`
                      : "Competitive Exam"}
                    {" · "}
                    {item.isActive === false ? "Inactive" : "Active"}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editCategory(item)}
                    className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                    title="Edit category"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(item)}
                    className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50"
                    title="Delete category"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ACADEMIC SELECTION */}
      <section className={sectionClass}>
        <div className={headingClass}>
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <BookOpen size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Select Academic Structure
            </h2>
            <p className="text-sm text-gray-500">
              Select a category and subject to manage its series and chapters.
            </p>
          </div>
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
            Selected category:{" "}
            <strong className="text-violet-700">{selectedCategoryName}</strong>
          </p>
        )}
      </section>

      {/* SUBJECT FORM */}
      <section className={sectionClass}>
        <div className={headingClass}>
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <BookMarked size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingSubject ? "Edit Subject" : "Create Subject"}
            </h2>
            <p className="text-sm text-gray-500">
              Add a subject under the selected exam category.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubjectSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Subject Name *
            </label>
            <input
              required
              maxLength={100}
              className={inputClass}
              placeholder="e.g. Mathematics, Science, English"
              value={subjectForm.name}
              onChange={(e) =>
                setSubjectForm({ ...subjectForm, name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description
            </label>
            <textarea
              rows={2}
              maxLength={1000}
              className={inputClass}
              value={subjectForm.description}
              onChange={(e) =>
                setSubjectForm({
                  ...subjectForm,
                  description: e.target.value,
                })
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
              value={subjectForm.sortOrder}
              onChange={(e) =>
                setSubjectForm({ ...subjectForm, sortOrder: e.target.value })
              }
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              disabled={!selectedCategory || loading.saving}
              className={buttonClass}
            >
              <Plus size={18} />
              {editingSubject ? "Update Subject" : "Create Subject"}
            </button>

            {editingSubject && (
              <button
                type="button"
                onClick={() => cancelEdit("subject")}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
            )}
          </div>

          {!selectedCategory && (
            <p className="text-xs text-amber-600">
              Select an exam category before creating a subject.
            </p>
          )}
        </form>
      </section>

      {/* SUBJECT LIST */}
      {selectedCategory && (
        <section className={sectionClass}>
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Subjects in {selectedCategoryName}
          </h2>

          {subjects.length === 0 ? (
            <p className="py-5 text-center text-sm text-gray-500">
              No subjects found for this category.
            </p>
          ) : (
            <div className="space-y-3">
              {subjects.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.isActive === false ? "Inactive" : "Active"}
                      {" · Sort order: "}
                      {item.sortOrder ?? 0}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => editSubject(item)}
                      className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                      title="Edit subject"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSubject(item)}
                      className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50"
                      title="Delete subject"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TEST SERIES FORM */}
      <section className={sectionClass}>
        <div className={headingClass}>
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <ClipboardList size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingSeries ? "Edit Test Series" : "Create Test Series"}
            </h2>
            <p className="text-sm text-gray-500">
              {selectedSubjectName
                ? `Create a test series under ${selectedSubjectName}.`
                : "Select a category and subject above first."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSeriesSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Series Name *
              </label>
              <input
                required
                maxLength={150}
                className={inputClass}
                placeholder="e.g. Class 10 Mathematics Chapter Tests"
                value={seriesForm.name}
                onChange={(e) =>
                  setSeriesForm({ ...seriesForm, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Series Type *
              </label>
              <select
                className={inputClass}
                value={seriesForm.seriesType}
                onChange={(e) =>
                  setSeriesForm({ ...seriesForm, seriesType: e.target.value })
                }
              >
                <option value="chapter-wise">Chapter-wise</option>
                <option value="topic-wise">Topic-wise</option>
                <option value="full-syllabus">Full Syllabus</option>
                <option value="previous-year">Previous Year</option>
                <option value="mock-test">Mock Test</option>
                <option value="practice">Practice</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Publication Status
              </label>
              <select
                className={inputClass}
                value={seriesForm.status}
                onChange={(e) =>
                  setSeriesForm({ ...seriesForm, status: e.target.value })
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Sort Order
              </label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={seriesForm.sortOrder}
                onChange={(e) =>
                  setSeriesForm({ ...seriesForm, sortOrder: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Description
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                className={inputClass}
                placeholder="Describe this test series..."
                value={seriesForm.description}
                onChange={(e) =>
                  setSeriesForm({
                    ...seriesForm,
                    description: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              disabled={!selectedCategory || !selectedSubject || loading.saving}
              className={buttonClass}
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
                onClick={() => cancelEdit("series")}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* TEST SERIES LIST */}
      <section className={sectionClass}>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Manage Test Series
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {selectedSubjectName
                ? `Test series under ${selectedSubjectName}.`
                : "Select a subject to view its test series."}
            </p>
          </div>

          {loading.series && (
            <RefreshCw size={18} className="animate-spin text-violet-600" />
          )}
        </div>

        {!selectedSubject ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Select a category and subject to view test series.
          </p>
        ) : series.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No test series found. Create the first one above.
          </p>
        ) : (
          <div className="space-y-3">
            {series.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
              >
                <div>
                  <p className="font-semibold text-gray-900">{item.name}</p>
                  <p className="mt-1 text-xs capitalize text-gray-500">
                    {item.seriesType?.replaceAll("-", " ")}
                    {" · "}
                    {item.status}
                    {" · Sort order: "}
                    {item.sortOrder ?? 0}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => editSeries(item)}
                    className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                    title="Edit test series"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSeriesStatus(item)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50"
                  >
                    {item.status === "published" ? "Move to Draft" : "Publish"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteSeries(item)}
                    className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50"
                    title="Delete test series"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CHAPTER FORM */}
      <section className={sectionClass}>
        <div className={headingClass}>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Layers size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingChapter ? "Edit Chapter" : "Create Chapter"}
            </h2>
            <p className="text-sm text-gray-500">
              {selectedSubjectName
                ? `Manage chapters under ${selectedSubjectName}.`
                : "Select a category and subject above first."}
            </p>
          </div>
        </div>

        <form onSubmit={handleChapterSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Chapter Name *
              </label>
              <input
                required
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Real Numbers"
                value={chapterForm.name}
                onChange={(e) =>
                  setChapterForm({ ...chapterForm, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Chapter Number
              </label>
              <input
                type="number"
                min="1"
                className={inputClass}
                placeholder="e.g. 1"
                value={chapterForm.chapterNumber}
                onChange={(e) =>
                  setChapterForm({
                    ...chapterForm,
                    chapterNumber: e.target.value,
                  })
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
                value={chapterForm.sortOrder}
                onChange={(e) =>
                  setChapterForm({ ...chapterForm, sortOrder: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Description
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                className={inputClass}
                placeholder="Describe this chapter..."
                value={chapterForm.description}
                onChange={(e) =>
                  setChapterForm({
                    ...chapterForm,
                    description: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              disabled={!selectedCategory || !selectedSubject || loading.saving}
              className={buttonClass}
            >
              <Plus size={18} />
              {loading.saving
                ? "Saving..."
                : editingChapter
                  ? "Update Chapter"
                  : "Create Chapter"}
            </button>

            {editingChapter && (
              <button
                type="button"
                onClick={() => cancelEdit("chapter")}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* CHAPTER LIST */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Manage Chapters</h2>
            <p className="mt-1 text-sm text-gray-500">
              {selectedSubjectName
                ? `Chapters in ${selectedSubjectName}`
                : "Select a subject to view its chapters."}
            </p>
          </div>

          {loading.chapters && (
            <RefreshCw size={19} className="animate-spin text-violet-600" />
          )}
        </div>

        {!selectedSubject ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Select an exam category and subject to view chapters.
          </div>
        ) : chapters.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen className="mx-auto text-gray-300" size={36} />
            <p className="mt-3 font-semibold text-gray-700">
              No chapters found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Create the first chapter using the form above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4">Chapter</th>
                  <th className="px-6 py-4">Number</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Sort Order</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {chapters.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      {item.description && (
                        <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                          {item.description}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {item.chapterNumber ?? "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.isActive !== false
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {item.sortOrder ?? 0}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => editChapter(item)}
                          title="Edit chapter"
                          className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleChapterStatus(item)}
                          title={item.isActive ? "Deactivate" : "Activate"}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50"
                        >
                          {item.isActive !== false ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteChapter(item)}
                          title="Delete chapter"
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

export default AdminAcademicManagement;
