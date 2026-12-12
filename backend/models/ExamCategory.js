const mongoose = require("mongoose");

const examCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Exam category name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: [true, "Exam category slug is required"],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Please provide a valid slug"],
    },

    categoryType: {
      type: String,
      required: true,
      enum: ["school", "competitive"],
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    classLevel: {
      type: String,
      trim: true,
      default: null,
      maxlength: 30,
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

examCategorySchema.index({
  categoryType: 1,
  isActive: 1,
  sortOrder: 1,
});

module.exports = mongoose.model("ExamCategory", examCategorySchema);
