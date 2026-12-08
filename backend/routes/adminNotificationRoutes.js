const express = require("express");
const router = express.Router();

const {
  createNotification,
  getAllNotifications,
  updateNotificationStatus,
} = require("../controllers/adminNotificationController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("admin"));

router.get("/", getAllNotifications);
router.post("/", createNotification);

router.patch("/:notificationId/status", updateNotificationStatus);

module.exports = router;
