const express = require("express");

const router = express.Router();

const {
  getSubjectsByCategory,
  getAdminSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} = require("../controllers/subjectController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// ======================================================
// PUBLIC ROUTES
// ======================================================

// Get active subjects for one exam category
router.get("/category/:categoryId", getSubjectsByCategory);

// ======================================================
// ADMIN ROUTES
// ======================================================

// Get all subjects, optionally filtered by category
router.get("/admin", protect, authorizeRoles("admin"), getAdminSubjects);

// Create subject
router.post("/", protect, authorizeRoles("admin"), createSubject);

// Update subject
router.patch("/:id", protect, authorizeRoles("admin"), updateSubject);

// Delete subject
router.delete("/:id", protect, authorizeRoles("admin"), deleteSubject);

module.exports = router;
