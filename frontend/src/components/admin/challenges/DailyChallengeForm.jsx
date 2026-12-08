import { useState } from "react";
import { Plus, Trash2, Save, LoaderCircle } from "lucide-react";

const getTodayDate = () => {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 10);
};

const formatDateForInput = (date) => {
  if (!date) return getTodayDate();

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return getTodayDate();
  }

  return parsedDate.toISOString().slice(0, 10);
};

const initialQuestion = () => ({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: "",
  marks: 1,
});

const normalizeInitialData = (data) => {
  if (!data) {
    return {
      title: "",
      description: "",
      date: getTodayDate(),
      category: "",
      difficulty: "Beginner",
      duration: 10,
      questions: [initialQuestion()],
    };
  }

  return {
    title: data.title || "",
    description: data.description || "",
    date: formatDateForInput(data.date),
    category: data.category || "",
    difficulty: data.difficulty || "Beginner",
    duration: data.duration || 10,
    questions:
      data.questions?.length > 0
        ? data.questions.map((question) => ({
            questionText: question.questionText || "",
            options:
              question.options?.length >= 2
                ? [...question.options]
                : ["", "", "", ""],
            correctAnswer: Number(question.correctAnswer ?? 0),
            explanation: question.explanation || "",
            marks: question.marks ?? 1,
          }))
        : [initialQuestion()],
  };
};

const DailyChallengeForm = ({
  initialData = null,
  onSubmit,
  submitting = false,
  submitLabel,
}) => {
  const isEditing = Boolean(initialData);

  const [formData, setFormData] = useState(() =>
    normalizeInitialData(initialData),
  );

  const [validationError, setValidationError] = useState("");

  const buttonLabel =
    submitLabel || (isEditing ? "Save Changes" : "Create Daily Challenge");

  // Update basic fields
  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Update question fields
  const updateQuestion = (questionIndex, field, value) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex ? { ...question, [field]: value } : question,
      ),
    }));
  };

  // Update individual option
  const updateOption = (questionIndex, optionIndex, value) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex) return question;

        const options = [...question.options];
        options[optionIndex] = value;

        return { ...question, options };
      }),
    }));
  };

  // Add question
  const addQuestion = () => {
    setFormData((previous) => ({
      ...previous,
      questions: [...previous.questions, initialQuestion()],
    }));
  };

  // Remove question
  const removeQuestion = (questionIndex) => {
    if (formData.questions.length === 1) return;

    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, index) => index !== questionIndex,
      ),
    }));
  };

  // Add option
  const addOption = (questionIndex) => {
    setFormData((previous) => ({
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
  };

  // Remove option
  const removeOption = (questionIndex, optionIndex) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex || question.options.length <= 2) {
          return question;
        }

        const options = question.options.filter(
          (_, currentIndex) => currentIndex !== optionIndex,
        );

        let correctAnswer = question.correctAnswer;

        if (correctAnswer === optionIndex) {
          correctAnswer = 0;
        } else if (correctAnswer > optionIndex) {
          correctAnswer -= 1;
        }

        return {
          ...question,
          options,
          correctAnswer,
        };
      }),
    }));
  };

  // Validate and submit
  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError("");

    if (!formData.title.trim()) {
      setValidationError("Please enter a challenge title.");
      return;
    }

    if (!formData.category.trim()) {
      setValidationError("Please enter a challenge category.");
      return;
    }

    if (!formData.date) {
      setValidationError("Please select a challenge date.");
      return;
    }

    const duration = Number(formData.duration);

    if (!Number.isInteger(duration) || duration < 1 || duration > 300) {
      setValidationError("Duration must be between 1 and 300 minutes.");
      return;
    }

    if (!formData.questions.length) {
      setValidationError("Add at least one question.");
      return;
    }

    const normalizedQuestions = formData.questions.map((question) => ({
      ...question,
      questionText: question.questionText.trim(),
      options: question.options.map((option) => option.trim()),
      explanation: question.explanation.trim(),
      correctAnswer: Number(question.correctAnswer),
      marks: Number(question.marks),
    }));

    const hasInvalidQuestion = normalizedQuestions.some(
      (question) =>
        !question.questionText ||
        question.options.length < 2 ||
        question.options.length > 6 ||
        question.options.some((option) => !option) ||
        !Number.isInteger(question.correctAnswer) ||
        question.correctAnswer < 0 ||
        question.correctAnswer >= question.options.length ||
        !Number.isFinite(question.marks) ||
        question.marks < 0,
    );

    if (hasInvalidQuestion) {
      setValidationError(
        "Please complete every question, option, correct answer and marks field correctly.",
      );
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      date: formData.date,
      category: formData.category.trim(),
      difficulty: formData.difficulty,
      duration,
      questions: normalizedQuestions,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      // The parent component handles and displays API errors.
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {/* Validation Error */}
      {validationError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {validationError}
        </div>
      )}

      {/* Challenge Details */}
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-900">Challenge Details</h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter the basic information about your daily challenge.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Title */}
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Challenge Title
            </label>

            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Daily General Knowledge Challenge"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description
            </label>

            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe today's challenge..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Challenge Date
            </label>

            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => updateField("date", e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Category
            </label>

            <input
              type="text"
              required
              value={formData.category}
              onChange={(e) => updateField("category", e.target.value)}
              placeholder="e.g. General Knowledge"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
            />
          </div>

          {/* Difficulty */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Difficulty
            </label>

            <select
              value={formData.difficulty}
              onChange={(e) => updateField("difficulty", e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Duration */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Duration (minutes)
            </label>

            <input
              type="number"
              required
              min="1"
              max="300"
              value={formData.duration}
              onChange={(e) => updateField("duration", e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
            />
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Challenge Questions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Add questions, answer options and correct answers.
            </p>
          </div>

          <button
            type="button"
            onClick={addQuestion}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            <Plus size={17} />
            Add Question
          </button>
        </div>

        {formData.questions.map((question, questionIndex) => (
          <div
            key={questionIndex}
            className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7"
          >
            {/* Question Header */}
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">
                Question {questionIndex + 1}
              </h3>

              <button
                type="button"
                disabled={submitting || formData.questions.length === 1}
                onClick={() => removeQuestion(questionIndex)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                title="Remove question"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Question Text */}
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Question Text
            </label>

            <textarea
              required
              rows={2}
              value={question.questionText}
              onChange={(e) =>
                updateQuestion(questionIndex, "questionText", e.target.value)
              }
              placeholder="Enter your question..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
            />

            {/* Options */}
            <div className="mt-5 space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                Answer Options
              </label>

              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center gap-2">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-sm font-bold text-violet-700">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>

                  <input
                    type="text"
                    required
                    value={option}
                    onChange={(e) =>
                      updateOption(questionIndex, optionIndex, e.target.value)
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
                  />

                  <button
                    type="button"
                    disabled={submitting || question.options.length <= 2}
                    onClick={() => removeOption(questionIndex, optionIndex)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                    title="Remove option"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              {question.options.length < 6 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => addOption(questionIndex)}
                  className="text-sm font-semibold text-violet-600 hover:text-violet-800 disabled:opacity-50"
                >
                  + Add another option
                </button>
              )}
            </div>

            {/* Correct Answer and Marks */}
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Correct Answer
                </label>

                <select
                  value={question.correctAnswer}
                  onChange={(e) =>
                    updateQuestion(
                      questionIndex,
                      "correctAnswer",
                      Number(e.target.value),
                    )
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                >
                  {question.options.map((option, index) => (
                    <option key={index} value={index}>
                      {String.fromCharCode(65 + index)} -{" "}
                      {option || `Option ${index + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Marks
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.5"
                  required
                  value={question.marks}
                  onChange={(e) =>
                    updateQuestion(questionIndex, "marks", e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>
            </div>

            {/* Explanation */}
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Explanation (optional)
              </label>

              <textarea
                rows={2}
                value={question.explanation}
                onChange={(e) =>
                  updateQuestion(questionIndex, "explanation", e.target.value)
                }
                placeholder="Explain why this answer is correct..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>
          </div>
        ))}
      </section>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}

          {submitting ? "Saving Challenge..." : buttonLabel}
        </button>
      </div>
    </form>
  );
};

export default DailyChallengeForm;
