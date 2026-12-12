const mongoose = require("mongoose");

const chapterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Chapter name is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: [true, "Chapter slug is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Please provide a valid chapter slug",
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

    chapterNumber: {
      type: Number,
      default: null,
      min: 1,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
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

// A chapter slug must be unique within its subject.
chapterSchema.index({ subject: 1, slug: 1 }, { unique: true });

// Efficient chapter filtering and ordering.
chapterSchema.index({
  examCategory: 1,
  subject: 1,
  isActive: 1,
  sortOrder: 1,
});

module.exports = mongoose.model("Chapter", chapterSchema);
