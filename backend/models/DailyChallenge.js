const mongoose = require("mongoose");

const dailyChallengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    date: {
      type: Date,
      required: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    questions: [
      {
        questionText: {
          type: String,
          required: true,
        },

        options: {
          type: [String],
          required: true,
          validate: {
            validator: (value) => value.length >= 2 && value.length <= 6,
            message: "Each question must have 2 to 6 options.",
          },
        },

        correctAnswer: {
          type: Number,
          required: true,
          min: 0,
        },

        explanation: {
          type: String,
          default: "",
        },

        marks: {
          type: Number,
          default: 1,
          min: 0,
        },
      },
    ],

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
    },
  },
  { timestamps: true },
);

dailyChallengeSchema.index({ date: 1, isActive: 1 });

module.exports = mongoose.model("DailyChallenge", dailyChallengeSchema);
