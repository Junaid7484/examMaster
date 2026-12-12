const mongoose = require("mongoose");

// --------------------------------------------------
// QUESTION SCHEMA
// --------------------------------------------------

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },

    options: {
      type: [String],
      required: [true, "Question options are required"],
      validate: {
        validator: (options) =>
          Array.isArray(options) &&
          options.length >= 2 &&
          options.length <= 6 &&
          options.every(
            (option) =>
              typeof option === "string" &&
              option.trim().length > 0 &&
              option.trim().length <= 500,
          ),
        message:
          "A question must have 2–6 non-empty options, each up to 500 characters",
      },
    },

    // Correct answer is a zero-based option index.
    // Never expose this field before test submission.
    correctAnswer: {
      type: Number,
      required: [true, "Correct answer is required"],
      min: 0,
      validate: {
        validator: function (value) {
          return (
            Number.isInteger(value) &&
            Array.isArray(this.options) &&
            value < this.options.length
          );
        },
        message: "Correct answer must match one of the available options",
      },
    },

    explanation: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },

    marks: {
      type: Number,
      required: true,
      min: 0,
      default: 1,
    },

    negativeMarks: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: true },
);

// --------------------------------------------------
// TEST SCHEMA
// --------------------------------------------------

const testSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Test title is required"],
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    // Existing fields preserved for backward compatibility.
    category: {
      type: String,
      required: [true, "Test category is required"],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    subject: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    // New hierarchy references.
    examCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExamCategory",
      default: null,
      index: true,
    },

    subjectRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      default: null,
      index: true,
    },

    testSeries: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TestSeries",
      default: null,
      index: true,
    },

    chapter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chapter",
      default: null,
      index: true,
    },

    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    duration: {
      type: Number,
      required: [true, "Test duration is required"],
      min: 1,
      max: 600,
    },

    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (questions) =>
          Array.isArray(questions) &&
          questions.length >= 1 &&
          questions.length <= 200,
        message: "A test must contain between 1 and 200 questions",
      },
    },

    totalMarks: {
      type: Number,
      default: 0,
      min: 0,
    },

    passingPercentage: {
      type: Number,
      default: 40,
      min: 0,
      max: 100,
    },

    accessType: {
      type: String,
      enum: ["free", "paid"],
      default: "free",
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: function (value) {
          return this.accessType !== "paid" || value >= 1;
        },
        message: "Paid tests must have a price of at least ₹1",
      },
    },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    shuffleQuestions: {
      type: Boolean,
      default: false,
    },

    showExplanations: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
  },
  { timestamps: true },
);

// --------------------------------------------------
// PRE-SAVE VALIDATION AND CALCULATIONS
// --------------------------------------------------

testSchema.pre("save", function () {
  // Recalculate total marks from actual questions.
  this.totalMarks = this.questions.reduce(
    (total, question) => total + question.marks,
    0,
  );

  // Free tests must never have a price.
  if (this.accessType === "free") {
    this.price = 0;
  }
});

// --------------------------------------------------
// INDEXES
// --------------------------------------------------

testSchema.index({
  status: 1,
  isActive: 1,
  category: 1,
});

testSchema.index({ createdAt: -1 });

testSchema.index({
  examCategory: 1,
  subjectRef: 1,
  testSeries: 1,
  chapter: 1,
  status: 1,
  isActive: 1,
});

// --------------------------------------------------
// MODEL
// --------------------------------------------------

module.exports = mongoose.model("Test", testSchema);
