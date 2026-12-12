const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: [true, "Subject slug is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Please provide a valid subject slug",
      ],
    },

    examCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExamCategory",
      required: [true, "Exam category is required"],
      index: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    image: {
      type: String,
      default: "",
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

// A subject slug must be unique within its exam category.
subjectSchema.index({ examCategory: 1, slug: 1 }, { unique: true });

subjectSchema.index({
  examCategory: 1,
  isActive: 1,
  sortOrder: 1,
});

module.exports = mongoose.model("Subject", subjectSchema);
