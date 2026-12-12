import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  LoaderCircle,
  BookOpen,
  Settings2,
  Lock,
  AlertTriangle,
  FileUp,
  FileText,
  CheckCircle2,
} from "lucide-react";

import api from "../../../services/api";

// ======================================================
// INITIAL DATA
// ======================================================

const createEmptyQuestion = () => ({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: "",
  marks: 1,
  negativeMarks: 0,
});

const createInitialForm = () => ({
  title: "",
  description: "",
  category: "",
  subject: "",
  examCategory: "",
  subjectRef: "",
  testSeries: "",
  chapter: "",
  difficulty: "Beginner",
  duration: 30,
  passingPercentage: 40,
  accessType: "free",
  price: 0,
  shuffleQuestions: false,
  showExplanations: true,
  questions: [createEmptyQuestion()],
});

const getId = (value) => {
  if (!value) return "";
  return typeof value === "object" ? value._id || "" : value;
};

const extractList = (response, keys = []) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data?.[key])) return data.data[key];
  }

  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const normalizeQuestion = (question) => ({
  ...createEmptyQuestion(),
  ...question,
  options:
    Array.isArray(question.options) && question.options.length > 0
      ? [...question.options]
      : ["", "", "", ""],
});

// ======================================================
// TEST FORM
// ======================================================

const TestForm = ({
  initialData,
  editRestrictions,
  onSubmit,
  submitting = false,
  submitLabel = "Create Test",
}) => {
  const pdfInputRef = useRef(null);

  const [form, setForm] = useState(() => {
    if (!initialData) return createInitialForm();

    return {
      ...createInitialForm(),
      ...initialData,
      examCategory: getId(initialData.examCategory),
      subjectRef: getId(initialData.subjectRef),
      testSeries: getId(initialData.testSeries),
      chapter: getId(initialData.chapter),
      questions:
        initialData.questions?.length > 0
          ? initialData.questions.map(normalizeQuestion)
          : [createEmptyQuestion()],
    };
  });

  const [formError, setFormError] = useState("");

  // ======================================================
  // ACADEMIC HIERARCHY STATES
  // ======================================================

  const [examCategories, setExamCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [testSeriesList, setTestSeriesList] = useState([]);
  const [chapters, setChapters] = useState([]);

  const [hierarchyLoading, setHierarchyLoading] = useState({
    categories: false,
    subjects: false,
    series: false,
    chapters: false,
  });

  const [hierarchyError, setHierarchyError] = useState("");

  // ======================================================
  // PDF STATES
  // ======================================================

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [pdfSuccess, setPdfSuccess] = useState("");
  const [pdfFileName, setPdfFileName] = useState("");
  const [pdfReport, setPdfReport] = useState(null);

  // ======================================================
  // EDITING RESTRICTIONS
  // ======================================================

  const lockedFields = editRestrictions?.lockedFields || {};

  const questionsLocked = Boolean(lockedFields.questions);
  const durationLocked = Boolean(lockedFields.duration);
  const passingPercentageLocked = Boolean(lockedFields.passingPercentage);
  const accessTypeLocked = Boolean(lockedFields.accessType);
  const priceLocked = Boolean(lockedFields.price);

  const hasAttempts = Boolean(editRestrictions?.hasAttempts);
  const hasPurchases = Boolean(editRestrictions?.hasPurchases);

  const isEditing = Boolean(initialData);

  // ======================================================
  // UPDATE FORM WHEN EDIT DATA CHANGES
  // ======================================================

  useEffect(() => {
    if (!initialData) return;

    setForm((previous) => ({
      ...previous,
      ...initialData,
      examCategory: getId(initialData.examCategory),
      subjectRef: getId(initialData.subjectRef),
      testSeries: getId(initialData.testSeries),
      chapter: getId(initialData.chapter),
      questions:
        initialData.questions?.length > 0
          ? initialData.questions.map(normalizeQuestion)
          : previous.questions,
    }));
  }, [initialData]);

  // ======================================================
  // LOAD EXAM CATEGORIES
  // GET /api/exam-categories/admin
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        setHierarchyLoading((previous) => ({
          ...previous,
          categories: true,
        }));

        setHierarchyError("");

        const response = await api.get("/exam-categories/admin");

        if (!active) return;

        setExamCategories(
          extractList(response, ["categories", "examCategories"]).filter(
            (item) => item?.isActive !== false,
          ),
        );
      } catch (error) {
        if (active) {
          setHierarchyError(
            error.response?.data?.message || "Unable to load exam categories.",
          );
        }
      } finally {
        if (active) {
          setHierarchyLoading((previous) => ({
            ...previous,
            categories: false,
          }));
        }
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  // ======================================================
  // LOAD SUBJECTS
  // GET /api/subjects/admin?examCategory=...
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadSubjects = async () => {
      setSubjects([]);

      setHierarchyLoading((previous) => ({
        ...previous,
        subjects: Boolean(form.examCategory),
      }));

      if (!form.examCategory) {
        setHierarchyLoading((previous) => ({
          ...previous,
          subjects: false,
        }));
        return;
      }

      try {
        setHierarchyError("");

        const response = await api.get("/subjects/admin", {
          params: {
            examCategory: form.examCategory,
          },
        });

        if (!active) return;

        setSubjects(
          extractList(response, ["subjects"]).filter(
            (item) => item?.isActive !== false,
          ),
        );
      } catch (error) {
        if (active) {
          console.error("Load Subjects Error:", error.response?.data || error);

          setSubjects([]);

          setHierarchyError(
            error.response?.data?.message || "Unable to load subjects.",
          );
        }
      } finally {
        if (active) {
          setHierarchyLoading((previous) => ({
            ...previous,
            subjects: false,
          }));
        }
      }
    };

    loadSubjects();

    return () => {
      active = false;
    };
  }, [form.examCategory]);

  // ======================================================
  // LOAD TEST SERIES
  // GET /api/test-series/admin?subject=...
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadTestSeries = async () => {
      setTestSeriesList([]);

      setHierarchyLoading((previous) => ({
        ...previous,
        series: Boolean(form.subjectRef),
      }));

      if (!form.subjectRef) {
        setHierarchyLoading((previous) => ({
          ...previous,
          series: false,
        }));
        return;
      }

      try {
        setHierarchyError("");

        const response = await api.get("/test-series/admin", {
          params: {
            subject: form.subjectRef,
          },
        });

        if (!active) return;

        setTestSeriesList(
          extractList(response, ["series", "testSeries"]).filter(
            (item) => item?.isActive !== false,
          ),
        );
      } catch (error) {
        if (active) {
          setTestSeriesList([]);

          setHierarchyError(
            error.response?.data?.message || "Unable to load test series.",
          );
        }
      } finally {
        if (active) {
          setHierarchyLoading((previous) => ({
            ...previous,
            series: false,
          }));
        }
      }
    };

    loadTestSeries();

    return () => {
      active = false;
    };
  }, [form.subjectRef]);

  // ======================================================
  // LOAD CHAPTERS
  // GET /api/chapters/admin?examCategory=...&subject=...
  // ======================================================

  useEffect(() => {
    let active = true;

    const loadChapters = async () => {
      setChapters([]);

      setHierarchyLoading((previous) => ({
        ...previous,
        chapters: Boolean(form.subjectRef),
      }));

      if (!form.subjectRef) {
        setHierarchyLoading((previous) => ({
          ...previous,
          chapters: false,
        }));
        return;
      }

      try {
        setHierarchyError("");

        const response = await api.get("/chapters/admin", {
          params: {
            examCategory: form.examCategory,
            subject: form.subjectRef,
          },
        });

        if (!active) return;

        setChapters(
          extractList(response, ["chapters"]).filter(
            (item) => item?.isActive !== false,
          ),
        );
      } catch (error) {
        if (active) {
          setChapters([]);

          setHierarchyError(
            error.response?.data?.message || "Unable to load chapters.",
          );
        }
      } finally {
        if (active) {
          setHierarchyLoading((previous) => ({
            ...previous,
            chapters: false,
          }));
        }
      }
    };

    loadChapters();

    return () => {
      active = false;
    };
  }, [form.subjectRef, form.examCategory]);

  // ======================================================
  // COMMON HELPERS
  // ======================================================

  const inputClass = (locked = false) =>
    `w-full rounded-xl border px-4 py-3 outline-none transition ${
      locked
        ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-500"
        : "border-gray-200 bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
    }`;

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
  };

  const updateQuestion = (questionIndex, field, value) => {
    if (questionsLocked) return;

    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex ? { ...question, [field]: value } : question,
      ),
    }));

    setFormError("");
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    if (questionsLocked) return;

    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex) return question;

        const options = [...question.options];
        options[optionIndex] = value;

        return { ...question, options };
      }),
    }));

    setFormError("");
  };

  const addQuestion = () => {
    if (questionsLocked) return;

    setForm((previous) => ({
      ...previous,
      questions: [...previous.questions, createEmptyQuestion()],
    }));

    setFormError("");
  };

  const removeQuestion = (questionIndex) => {
    if (questionsLocked) return;

    if (form.questions.length === 1) {
      setFormError("A test must contain at least one question.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, index) => index !== questionIndex,
      ),
    }));

    setFormError("");
  };

  const addOption = (questionIndex) => {
    if (questionsLocked) return;

    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex && question.options.length < 6
          ? {
              ...question,
              options: [...question.options, ""],
            }
          : question,
      ),
    }));

    setFormError("");
  };

  const removeOption = (questionIndex, optionIndex) => {
    if (questionsLocked) return;

    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex || question.options.length <= 2) {
          return question;
        }

        const options = question.options.filter(
          (_, currentIndex) => currentIndex !== optionIndex,
        );

        let correctAnswer = Number(question.correctAnswer);

        if (optionIndex === correctAnswer) {
          correctAnswer = 0;
        } else if (optionIndex < correctAnswer) {
          correctAnswer -= 1;
        }

        return { ...question, options, correctAnswer };
      }),
    }));

    setFormError("");
  };

  // ======================================================
  // PDF REPORT
  // ======================================================

  const createPDFReport = (data, importedCount = 0) => ({
    count: Number(data?.count ?? importedCount),
    skippedCount: Number(data?.skippedCount || 0),
    duplicateCount: Number(data?.duplicateCount || 0),
    usedOCR: Boolean(data?.usedOCR),
    pages: Number(data?.pages || 0),
    warning: data?.warning || "",
    requiresAnswerReview: data?.requiresAnswerReview !== false,
  });

  // ======================================================
  // PDF UPLOAD AND QUESTION EXTRACTION
  // ======================================================

  const handlePDFUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setPdfError("");
    setPdfSuccess("");
    setPdfReport(null);

    if (questionsLocked) {
      setPdfError("Questions cannot be changed for this test.");
      event.target.value = "";
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setPdfError("Please select a valid PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPdfError("PDF size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setPdfError("The selected PDF file is empty.");
      event.target.value = "";
      return;
    }

    setPdfFileName(file.name);
    setPdfLoading(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await api.post("/tests/extract-questions", formData);

      const data = response.data?.data || response.data;

      if (!Array.isArray(data.questions)) {
        throw new Error(
          "The server returned an invalid question extraction response.",
        );
      }

      const normalizedQuestions = data.questions.map((question, index) => {
        const options = Array.isArray(question.options)
          ? question.options.map((option) => String(option ?? "").trim())
          : [];

        if (
          !String(question.questionText || "").trim() ||
          options.length < 2 ||
          options.length > 6 ||
          options.some((option) => !option)
        ) {
          throw new Error(
            `Question ${index + 1} could not be imported because its question text or options were not extracted correctly. Please check the PDF formatting.`,
          );
        }

        const parsedAnswer = Number(question.correctAnswer);

        return {
          ...createEmptyQuestion(),
          questionText: String(question.questionText).trim(),
          options,
          correctAnswer:
            Number.isInteger(parsedAnswer) &&
            parsedAnswer >= 0 &&
            parsedAnswer < options.length
              ? parsedAnswer
              : -1,
          explanation: String(question.explanation || ""),
          marks: Number(question.marks ?? 1),
          negativeMarks: Number(question.negativeMarks ?? 0),
        };
      });

      const report = createPDFReport(data, normalizedQuestions.length);

      report.count = normalizedQuestions.length;
      setPdfReport(report);

      if (normalizedQuestions.length === 0) {
        setPdfError(
          data.message ||
            "No questions could be extracted from this PDF. Please check its formatting.",
        );
        return;
      }

      setForm((previous) => {
        const existingQuestions = previous.questions.filter(
          (question) =>
            question.questionText?.trim() ||
            question.explanation?.trim() ||
            question.options?.some((option) => option?.trim()),
        );

        return {
          ...previous,
          questions: [...existingQuestions, ...normalizedQuestions],
        };
      });

      setPdfSuccess(
        `Successfully imported ${normalizedQuestions.length} questions from "${file.name}".`,
      );

      setFormError("");

      setTimeout(() => {
        document.getElementById("test-questions-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    } catch (error) {
      const responseData = error.response?.data?.data || error.response?.data;

      if (responseData) {
        setPdfReport(createPDFReport(responseData));
      }

      setPdfError(
        responseData?.message ||
          error.message ||
          "Unable to extract questions from this PDF.",
      );
    } finally {
      setPdfLoading(false);

      if (pdfInputRef.current) {
        pdfInputRef.current.value = "";
      }
    }
  };

  // ======================================================
  // FORM VALIDATION AND SUBMISSION
  // ======================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || pdfLoading) return;

    setFormError("");

    if (!form.title.trim()) {
      setFormError("Please enter a test title.");
      return;
    }

    if (!form.examCategory || !form.subjectRef) {
      setFormError("Please select an exam category and subject.");
      return;
    }

    if (!Number.isFinite(Number(form.duration)) || Number(form.duration) <= 0) {
      setFormError("Duration must be greater than zero.");
      return;
    }

    if (
      !Number.isFinite(Number(form.passingPercentage)) ||
      Number(form.passingPercentage) < 0 ||
      Number(form.passingPercentage) > 100
    ) {
      setFormError("Passing percentage must be between 0 and 100.");
      return;
    }

    if (!["free", "paid"].includes(form.accessType)) {
      setFormError("Please select a valid test access type.");
      return;
    }

    if (
      form.accessType === "paid" &&
      (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0)
    ) {
      setFormError("Enter a price greater than zero for paid tests.");
      return;
    }

    if (!form.questions.length) {
      setFormError("Please add at least one question.");
      return;
    }

    for (let index = 0; index < form.questions.length; index += 1) {
      const question = form.questions[index];
      const questionNumber = index + 1;

      if (!question.questionText.trim()) {
        setFormError(`Please enter question ${questionNumber}.`);
        return;
      }

      if (
        question.options.length < 2 ||
        question.options.length > 6 ||
        question.options.some(
          (option) => typeof option !== "string" || !option.trim(),
        )
      ) {
        setFormError(
          `Question ${questionNumber} must have between 2 and 6 complete options.`,
        );
        return;
      }

      if (
        !Number.isInteger(Number(question.correctAnswer)) ||
        Number(question.correctAnswer) < 0 ||
        Number(question.correctAnswer) >= question.options.length
      ) {
        setFormError(
          `Select a valid correct answer for question ${questionNumber}.`,
        );
        return;
      }

      if (
        !Number.isFinite(Number(question.marks)) ||
        Number(question.marks) < 0
      ) {
        setFormError(
          `Marks for question ${questionNumber} must be zero or greater.`,
        );
        return;
      }

      if (
        !Number.isFinite(Number(question.negativeMarks)) ||
        Number(question.negativeMarks) < 0
      ) {
        setFormError(
          `Negative marks for question ${questionNumber} must be zero or greater.`,
        );
        return;
      }
    }

    const selectedCategory = examCategories.find(
      (item) => item._id === form.examCategory,
    );

    const selectedSubject = subjects.find(
      (item) => item._id === form.subjectRef,
    );

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),

      // Keep legacy fields for backward compatibility.
      category: selectedCategory?.name || form.category.trim(),
      subject: selectedSubject?.name || form.subject.trim(),

      // Academic hierarchy references.
      examCategory: form.examCategory || null,
      subjectRef: form.subjectRef || null,
      testSeries: form.testSeries || null,
      chapter: form.chapter || null,

      duration: Number(form.duration),
      passingPercentage: Number(form.passingPercentage),
      price: form.accessType === "paid" ? Number(form.price) : 0,

      questions: form.questions.map((question) => ({
        ...question,
        questionText: question.questionText.trim(),
        explanation: question.explanation.trim(),
        correctAnswer: Number(question.correctAnswer),
        marks: Number(question.marks),
        negativeMarks: Number(question.negativeMarks),
        options: question.options.map((option) => option.trim()),
      })),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          error.message ||
          "Unable to save the test. Please try again.",
      );
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      {/* EDITING RESTRICTIONS */}

      {isEditing && (hasAttempts || hasPurchases) && (
        <section className="space-y-3">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <AlertTriangle
              size={22}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <h3 className="font-bold text-amber-900">
                Editing restrictions are active
              </h3>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                Some test settings are locked to protect existing student
                attempts and purchase records. You can still update the unlocked
                information.
              </p>
            </div>
          </div>

          {hasAttempts && (
            <div className="flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50 p-4">
              <Lock size={19} className="mt-0.5 shrink-0 text-violet-700" />

              <div>
                <p className="text-sm font-bold text-violet-900">
                  Student attempts already exist
                </p>

                <p className="mt-1 text-sm text-violet-800">
                  Questions, examination duration and passing percentage cannot
                  be changed because students have already attempted this test.
                </p>
              </div>
            </div>
          )}

          {hasPurchases && (
            <div className="flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50 p-4">
              <Lock size={19} className="mt-0.5 shrink-0 text-violet-700" />

              <div>
                <p className="text-sm font-bold text-violet-900">
                  Successful purchases already exist
                </p>

                <p className="mt-1 text-sm text-violet-800">
                  Access type and price cannot be changed because students have
                  purchased this test.
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* BASIC TEST DETAILS */}

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <BookOpen size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Test Information
            </h2>

            <p className="text-sm text-gray-500">
              Enter the basic details of your test.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Test Title *
            </label>

            <input
              required
              maxLength={150}
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Mathematics Mock Test"
              className={inputClass()}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description
            </label>

            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe what this test covers..."
              className={inputClass()}
            />
          </div>

          {/* ACADEMIC HIERARCHY */}

          <div className="md:col-span-2">
            <div className="mb-4">
              <h3 className="text-base font-bold text-gray-900">
                Exam & Test Organization
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Choose an exam category, then its subject, test series and
                chapter.
              </p>
            </div>

            {hierarchyError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {hierarchyError}
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-2">
              {/* CATEGORY */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Exam Category *
                </label>

                <select
                  required
                  value={form.examCategory}
                  disabled={hierarchyLoading.categories}
                  onChange={(e) => {
                    const selected = examCategories.find(
                      (item) => item._id === e.target.value,
                    );

                    setForm((previous) => ({
                      ...previous,
                      examCategory: e.target.value,
                      category: selected?.name || "",
                      subjectRef: "",
                      subject: "",
                      testSeries: "",
                      chapter: "",
                    }));

                    setSubjects([]);
                    setTestSeriesList([]);
                    setChapters([]);
                    setHierarchyError("");
                    setFormError("");
                  }}
                  className={inputClass(hierarchyLoading.categories)}
                >
                  <option value="">
                    {hierarchyLoading.categories
                      ? "Loading exam categories..."
                      : "Select exam category"}
                  </option>

                  {examCategories.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* SUBJECT */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Subject *
                </label>

                <select
                  required
                  value={form.subjectRef}
                  disabled={!form.examCategory || hierarchyLoading.subjects}
                  onChange={(e) => {
                    const selected = subjects.find(
                      (item) => item._id === e.target.value,
                    );

                    setForm((previous) => ({
                      ...previous,
                      subjectRef: e.target.value,
                      subject: selected?.name || "",
                      testSeries: "",
                      chapter: "",
                    }));

                    setTestSeriesList([]);
                    setChapters([]);
                    setHierarchyError("");
                    setFormError("");
                  }}
                  className={inputClass(
                    !form.examCategory || hierarchyLoading.subjects,
                  )}
                >
                  <option value="">
                    {!form.examCategory
                      ? "Select exam category first"
                      : hierarchyLoading.subjects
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

              {/* TEST SERIES */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Test Series
                </label>

                <select
                  value={form.testSeries}
                  disabled={!form.subjectRef || hierarchyLoading.series}
                  onChange={(e) => updateField("testSeries", e.target.value)}
                  className={inputClass(
                    !form.subjectRef || hierarchyLoading.series,
                  )}
                >
                  <option value="">
                    {!form.subjectRef
                      ? "Select subject first"
                      : hierarchyLoading.series
                        ? "Loading test series..."
                        : "Select test series (optional)"}
                  </option>

                  {testSeriesList.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* CHAPTER */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Chapter
                </label>

                <select
                  value={form.chapter}
                  disabled={!form.subjectRef || hierarchyLoading.chapters}
                  onChange={(e) => updateField("chapter", e.target.value)}
                  className={inputClass(
                    !form.subjectRef || hierarchyLoading.chapters,
                  )}
                >
                  <option value="">
                    {!form.subjectRef
                      ? "Select subject first"
                      : hierarchyLoading.chapters
                        ? "Loading chapters..."
                        : "Select chapter (optional)"}
                  </option>

                  {chapters.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* DIFFICULTY */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Difficulty
            </label>

            <select
              value={form.difficulty}
              onChange={(e) => updateField("difficulty", e.target.value)}
              className={inputClass()}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* DURATION */}

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              Duration (minutes) *
              {durationLocked && <Lock size={14} className="text-amber-600" />}
            </label>

            <input
              required
              type="number"
              min="1"
              value={form.duration}
              disabled={durationLocked}
              onChange={(e) => updateField("duration", e.target.value)}
              className={inputClass(durationLocked)}
            />

            {durationLocked && (
              <p className="mt-1 text-xs text-amber-700">
                Locked because student attempts exist.
              </p>
            )}
          </div>

          {/* PASSING PERCENTAGE */}

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              Passing Percentage
              {passingPercentageLocked && (
                <Lock size={14} className="text-amber-600" />
              )}
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={form.passingPercentage}
              disabled={passingPercentageLocked}
              onChange={(e) => updateField("passingPercentage", e.target.value)}
              className={inputClass(passingPercentageLocked)}
            />

            {passingPercentageLocked && (
              <p className="mt-1 text-xs text-amber-700">
                Locked because student attempts exist.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* TEST SETTINGS */}

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
            <Settings2 size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">Test Settings</h2>

            <p className="text-sm text-gray-500">
              Configure access and examination preferences.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              Access Type
              {accessTypeLocked && (
                <Lock size={14} className="text-amber-600" />
              )}
            </label>

            <select
              value={form.accessType}
              disabled={accessTypeLocked}
              onChange={(e) => updateField("accessType", e.target.value)}
              className={inputClass(accessTypeLocked)}
            >
              <option value="free">Free Test</option>
              <option value="paid">Paid Test</option>
            </select>

            {accessTypeLocked && (
              <p className="mt-1 text-xs text-amber-700">
                Locked because successful purchases exist.
              </p>
            )}
          </div>

          {form.accessType === "paid" && (
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                Price (₹) *
                {priceLocked && <Lock size={14} className="text-amber-600" />}
              </label>

              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={form.price}
                disabled={priceLocked}
                onChange={(e) => updateField("price", e.target.value)}
                className={inputClass(priceLocked)}
              />

              {priceLocked && (
                <p className="mt-1 text-xs text-amber-700">
                  Locked because successful purchases exist.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 space-y-4">
          <label className="flex items-center gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={Boolean(form.shuffleQuestions)}
              onChange={(e) =>
                updateField("shuffleQuestions", e.target.checked)
              }
              className="h-4 w-4 accent-violet-600"
            />
            Shuffle questions for each student
          </label>

          <label className="flex items-center gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={Boolean(form.showExplanations)}
              onChange={(e) =>
                updateField("showExplanations", e.target.checked)
              }
              className="h-4 w-4 accent-violet-600"
            />
            Show question explanations in results
          </label>
        </div>
      </section>

      {/* PDF IMPORT AND QUESTIONS */}

      <section id="test-questions-section" className="space-y-5">
        {!questionsLocked && (
          <div className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
                <FileUp size={24} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-gray-900">
                  Import Questions from PDF
                </h3>

                <p className="mt-1 text-sm leading-6 text-gray-500">
                  Upload your question paper. All questions successfully
                  extracted from the PDF will automatically appear below.
                </p>

                <p className="mt-2 text-xs text-green-700">
                  Supports text-based PDFs, scanned PDFs, image-based PDFs, and
                  multi-page question papers using automatic OCR.
                </p>
              </div>
            </div>

            <input
              ref={pdfInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handlePDFUpload}
              className="hidden"
            />

            <div className="mt-5">
              <button
                type="button"
                disabled={pdfLoading || submitting}
                onClick={() => pdfInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pdfLoading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Extracting and Importing Questions...
                  </>
                ) : (
                  <>
                    <FileUp size={18} />
                    Upload PDF Question Paper
                  </>
                )}
              </button>

              <p className="mt-2 text-xs text-gray-400">
                PDF only · Maximum file size: 10 MB
              </p>
            </div>

            {pdfFileName && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-gray-50 p-3">
                <FileText size={19} className="shrink-0 text-violet-600" />

                <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                  {pdfFileName}
                </span>
              </div>
            )}

            {pdfError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {pdfError}
              </div>
            )}

            {pdfSuccess && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
              >
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <p>{pdfSuccess}</p>
              </div>
            )}

            {/* PDF EXTRACTION REPORT */}

            {pdfReport && (
              <div className="mt-5 space-y-4 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={20} className="text-violet-700" />

                  <h4 className="font-bold text-gray-900">
                    PDF Extraction Report
                  </h4>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-gray-100 bg-white p-3">
                    <p className="text-xs font-medium text-gray-500">
                      Imported
                    </p>
                    <p className="mt-1 text-2xl font-bold text-green-600">
                      {pdfReport.count}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-100 bg-white p-3">
                    <p className="text-xs font-medium text-gray-500">Skipped</p>
                    <p className="mt-1 text-2xl font-bold text-amber-600">
                      {pdfReport.skippedCount}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-100 bg-white p-3">
                    <p className="text-xs font-medium text-gray-500">
                      Duplicates
                    </p>
                    <p className="mt-1 text-2xl font-bold text-orange-600">
                      {pdfReport.duplicateCount}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-100 bg-white p-3">
                    <p className="text-xs font-medium text-gray-500">Pages</p>
                    <p className="mt-1 text-2xl font-bold text-violet-700">
                      {pdfReport.pages}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      pdfReport.usedOCR
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {pdfReport.usedOCR ? "OCR was used" : "Text extraction"}
                  </span>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {pdfReport.count} questions imported
                  </span>
                </div>

                {pdfReport.requiresAnswerReview && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <AlertTriangle
                      size={18}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <div>
                      <p className="text-sm font-semibold text-amber-900">
                        Correct answers need verification
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        Review every imported question and select its correct
                        answer before saving the test. Do not assume that the
                        extracted answer is correct.
                      </p>
                    </div>
                  </div>
                )}

                {pdfReport.warning && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    {pdfReport.warning}
                  </div>
                )}

                {pdfReport.count > 0 && (
                  <p className="text-xs leading-5 text-gray-500">
                    Imported questions have been added to the question editor
                    below. Please review their text, options, and correct
                    answers before saving.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* QUESTIONS HEADING */}

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
              Questions ({form.questions.length})
              {questionsLocked && <Lock size={17} className="text-amber-600" />}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {questionsLocked
                ? "Questions are read-only because students have already attempted this test."
                : "Add multiple-choice questions or import them automatically from a PDF."}
            </p>
          </div>

          {!questionsLocked && (
            <button
              type="button"
              onClick={addQuestion}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Plus size={18} />
              Add Question
            </button>
          )}
        </div>

        {/* QUESTION EDITOR */}

        {form.questions.map((question, questionIndex) => (
          <div
            key={question._id || questionIndex}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">
                Question {questionIndex + 1}
              </h3>

              {!questionsLocked && (
                <button
                  type="button"
                  onClick={() => removeQuestion(questionIndex)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  title="Remove question"
                  aria-label={`Remove question ${questionIndex + 1}`}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Question *
            </label>

            <textarea
              required
              rows={3}
              value={question.questionText}
              disabled={questionsLocked}
              onChange={(e) =>
                updateQuestion(questionIndex, "questionText", e.target.value)
              }
              placeholder="Enter your question..."
              className={`mb-5 ${inputClass(questionsLocked)}`}
            />

            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">
                Answer Options *
              </label>

              {!questionsLocked && (
                <button
                  type="button"
                  onClick={() => addOption(questionIndex)}
                  disabled={question.options.length >= 6}
                  className="text-sm font-semibold text-violet-600 disabled:opacity-40"
                >
                  + Add Option
                </button>
              )}
            </div>

            <div className="space-y-3">
              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name={`correct-${questionIndex}`}
                    checked={Number(question.correctAnswer) === optionIndex}
                    disabled={questionsLocked}
                    onChange={() =>
                      updateQuestion(
                        questionIndex,
                        "correctAnswer",
                        optionIndex,
                      )
                    }
                    className="h-4 w-4 accent-violet-600"
                    title="Mark as correct answer"
                    aria-label={`Mark option ${optionIndex + 1} as correct`}
                  />

                  <input
                    required
                    value={option}
                    disabled={questionsLocked}
                    onChange={(e) =>
                      updateOption(questionIndex, optionIndex, e.target.value)
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    className={`min-w-0 flex-1 ${inputClass(questionsLocked)}`}
                  />

                  {!questionsLocked && question.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(questionIndex, optionIndex)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      title="Remove option"
                      aria-label={`Remove option ${optionIndex + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-gray-500">
              {questionsLocked
                ? "Correct answer and options cannot be changed."
                : "Select the radio button beside the correct answer."}
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Marks
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={question.marks}
                  disabled={questionsLocked}
                  onChange={(e) =>
                    updateQuestion(questionIndex, "marks", e.target.value)
                  }
                  className={inputClass(questionsLocked)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Negative Marks
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={question.negativeMarks}
                  disabled={questionsLocked}
                  onChange={(e) =>
                    updateQuestion(
                      questionIndex,
                      "negativeMarks",
                      e.target.value,
                    )
                  }
                  className={inputClass(questionsLocked)}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Explanation
                </label>

                <textarea
                  rows={2}
                  value={question.explanation}
                  disabled={questionsLocked}
                  onChange={(e) =>
                    updateQuestion(questionIndex, "explanation", e.target.value)
                  }
                  placeholder="Explain why this answer is correct..."
                  className={inputClass(questionsLocked)}
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* SUBMIT */}

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={submitting || pdfLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <Save size={19} />
          )}

          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default TestForm;
