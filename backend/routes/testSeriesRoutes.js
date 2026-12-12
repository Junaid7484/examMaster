const express = require("express");

const router = express.Router();

const {
  getTestSeriesBySubject,
  getAdminTestSeries,
  createTestSeries,
  updateTestSeries,
  deleteTestSeries,
} = require("../controllers/testSeriesController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public: Get published test series by subject
router.get("/subject/:subjectId", getTestSeriesBySubject);

// Admin: Get all test series
router.get("/admin", protect, authorizeRoles("admin"), getAdminTestSeries);

// Admin: Create test series
router.post("/", protect, authorizeRoles("admin"), createTestSeries);

// Admin: Update test series
router.patch("/:id", protect, authorizeRoles("admin"), updateTestSeries);

// Admin: Delete test series
router.delete("/:id", protect, authorizeRoles("admin"), deleteTestSeries);

module.exports = router;
