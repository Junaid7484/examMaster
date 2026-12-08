const express = require("express");
const router = express.Router();

const {
  startTest,
  submitTest,
  getMyAttempts,
  getAttemptById,
  getAdminTestAnalytics,
  getLeaderboard,
  getAdminStudentPerformance,
  getAdminStudentPerformanceById,
} = require("../controllers/testAttemptController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Admin analytics
router.get(
  "/admin/analytics",
  protect,
  authorizeRoles("admin"),
  getAdminTestAnalytics,
);

// Admin student performance list
router.get(
  "/admin/student-performance",
  protect,
  authorizeRoles("admin"),
  getAdminStudentPerformance,
);

// Admin individual student performance
router.get(
  "/admin/student-performance/:studentId",
  protect,
  authorizeRoles("admin"),
  getAdminStudentPerformanceById,
);

// Public leaderboard
router.get("/leaderboard", getLeaderboard);

// Student-only routes
router.use(protect, authorizeRoles("student"));

router.post("/start/:testId", startTest);
router.post("/submit/:attemptId", submitTest);
router.get("/my-attempts", getMyAttempts);
router.get("/:attemptId", getAttemptById);

module.exports = router;
