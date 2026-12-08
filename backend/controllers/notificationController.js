const mongoose = require("mongoose");
const Notification = require("../models/Notification");

// Build notification filter for the logged-in student
const getStudentNotificationFilter = (studentId) => ({
  isActive: true,
  $or: [{ student: studentId }, { student: null }],
  dismissedBy: { $nin: [studentId] },
});

// Format notifications with student-specific read status
const formatNotifications = (notifications, studentId) => {
  return notifications.map((notification) => {
    const isRead = (notification.readBy || []).some(
      (id) => id.toString() === studentId.toString(),
    );

    const { readBy, dismissedBy, ...rest } = notification;

    return {
      ...rest,
      isRead,
    };
  });
};

// Get logged-in student's notifications
const getMyNotifications = async (req, res) => {
  try {
    const studentId = req.student._id;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const filter = getStudentNotificationFilter(studentId);

    const unreadFilter = {
      ...filter,
      readBy: { $nin: [studentId] },
    };

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),

      Notification.countDocuments(unreadFilter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        notifications: formatNotifications(notifications, studentId),
        unreadCount,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications.",
    });
  }
};

// Mark one notification as read
const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const studentId = req.student._id;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        ...getStudentNotificationFilter(studentId),
      },
      {
        $addToSet: { readBy: studentId },
      },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    const { readBy, dismissedBy, ...rest } = notification;

    res.status(200).json({
      success: true,
      data: {
        notification: {
          ...rest,
          isRead: true,
        },
      },
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notification.",
    });
  }
};

// Mark all notifications as read for this student only
const markAllNotificationsAsRead = async (req, res) => {
  try {
    const studentId = req.student._id;

    await Notification.updateMany(
      {
        ...getStudentNotificationFilter(studentId),
        readBy: { $nin: [studentId] },
      },
      {
        $addToSet: { readBy: studentId },
      },
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications.",
    });
  }
};

// Dismiss notification for this student only
const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const studentId = req.student._id;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        ...getStudentNotificationFilter(studentId),
      },
      {
        $addToSet: { dismissedBy: studentId },
      },
      {
        new: true,
      },
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification dismissed successfully.",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to dismiss notification.",
    });
  }
};

module.exports = {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};
