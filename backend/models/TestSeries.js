const mongoose = require("mongoose");

const testSeriesSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Test series name is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: [true, "Test series slug is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Please provide a valid test series slug",
      ],
    },

    examCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExamCategory",
      required: [true, "Exam category is required"],
      index: true,
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject is required"],
      index: true,
    },

    seriesType: {
      type: String,
      required: true,
      enum: [
        "chapter-wise",
        "topic-wise",
        "full-syllabus",
        "previous-year",
        "mock-test",
        "practice",
        "other",
      ],
      default: "chapter-wise",
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    thumbnail: {
      type: String,
      default: "",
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

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Unique series slug within a subject.
testSeriesSchema.index({ subject: 1, slug: 1 }, { unique: true });

// Efficient filtering and sorting.
testSeriesSchema.index({
  examCategory: 1,
  subject: 1,
  status: 1,
  isActive: 1,
  sortOrder: 1,
});

module.exports = mongoose.model("TestSeries", testSeriesSchema);
