const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const Student = require("../models/Student");

// Create notification for all students or one student
const createNotification = async (req, res) => {
  try {
    const {
      title,
      message,
      type = "announcement",
      link = "",
      studentId,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required.",
      });
    }

    if (title.trim().length > 150) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 150 characters.",
      });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 1000 characters.",
      });
    }

    const allowedTypes = [
      "test",
      "result",
      "challenge",
      "competition",
      "certificate",
      "announcement",
      "system",
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification type.",
      });
    }

    if (typeof link !== "string" || link.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification link.",
      });
    }

    let recipient = null;

    if (studentId) {
      if (
        typeof studentId !== "string" ||
        !mongoose.Types.ObjectId.isValid(studentId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID.",
        });
      }

      const student = await Student.findOne({
        _id: studentId,
        role: "student",
        isActive: true,
      }).select("_id");

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Active student not found.",
        });
      }

      recipient = student._id;
    }

    const notification = await Notification.create({
      student: recipient,
      title: title.trim(),
      message: message.trim(),
      type,
      link: link.trim(),
      readBy: [],
      dismissedBy: [],
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: studentId
        ? "Notification sent to the student."
        : "Announcement sent to all students.",
      data: { notification },
    });
  } catch (error) {
    console.error("Create notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create notification.",
    });
  }
};

// Get all notifications with pagination and filters
const getAllNotifications = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const filter = {};

    // Filter by active status
    if (req.query.status === "active") {
      filter.isActive = true;
    } else if (req.query.status === "inactive") {
      filter.isActive = false;
    }

    // Filter by notification type
    if (req.query.type) {
      const allowedTypes = [
        "test",
        "result",
        "challenge",
        "competition",
        "certificate",
        "announcement",
        "system",
      ];

      if (!allowedTypes.includes(req.query.type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid notification type filter.",
        });
      }

      filter.type = req.query.type;
    }

    // Filter by recipient
    if (req.query.recipient === "all") {
      filter.student = null;
    } else if (req.query.recipient === "individual") {
      filter.student = { $ne: null };
    }

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .populate("student", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        notifications,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get admin notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications.",
    });
  }
};

// Activate or deactivate a notification
const updateNotificationStatus = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { isActive },
      { new: true, runValidators: true },
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Notification activated successfully."
        : "Notification deactivated successfully.",
      data: { notification },
    });
  } catch (error) {
    console.error("Update notification status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update notification status.",
    });
  }
};

module.exports = {
  createNotification,
  getAllNotifications,
  updateNotificationStatus,
};
