const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // Specific student, or null for all students
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    type: {
      type: String,
      enum: [
        "test",
        "result",
        "challenge",
        "competition",
        "certificate",
        "announcement",
        "system",
      ],
      default: "system",
    },

    link: {
      type: String,
      default: "",
      trim: true,
    },

    // Students who have individually read this notification
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
      },
    ],

    // Students who have individually dismissed this notification
    dismissedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
      },
    ],

    // Admin can deactivate a notification for everyone
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Student-specific notification queries
notificationSchema.index({
  student: 1,
  isActive: 1,
  createdAt: -1,
});

// Individual read-status queries
notificationSchema.index({
  readBy: 1,
  isActive: 1,
});

// Individual dismissal queries
notificationSchema.index({
  dismissedBy: 1,
  isActive: 1,
});

module.exports = mongoose.model("Notification", notificationSchema);
