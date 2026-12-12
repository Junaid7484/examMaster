const express = require("express");

const router = express.Router();

const {
  getChaptersBySubject,
  getAdminChapters,
  createChapter,
  updateChapter,
  deleteChapter,
} = require("../controllers/chapterController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public: Get active chapters by subject
router.get("/subject/:subjectId", getChaptersBySubject);

// Admin: Get all chapters
router.get("/admin", protect, authorizeRoles("admin"), getAdminChapters);

// Admin: Create chapter
router.post("/", protect, authorizeRoles("admin"), createChapter);

// Admin: Update chapter
router.patch("/:id", protect, authorizeRoles("admin"), updateChapter);

// Admin: Delete chapter
router.delete("/:id", protect, authorizeRoles("admin"), deleteChapter);

module.exports = router;
