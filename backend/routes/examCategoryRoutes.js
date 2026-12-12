const express = require("express");

const router = express.Router();

const {
  getExamCategories,
  getAdminExamCategories,
  createExamCategory,
  updateExamCategory,
  deleteExamCategory,
} = require("../controllers/examCategoryController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public: Get active exam categories
router.get("/", getExamCategories);

// Admin: Get all categories, including drafts/inactive ones
router.get("/admin", protect, authorizeRoles("admin"), getAdminExamCategories);

// Admin: Create category
router.post("/", protect, authorizeRoles("admin"), createExamCategory);

// Admin: Update category
router.patch("/:id", protect, authorizeRoles("admin"), updateExamCategory);

// Admin: Delete category
router.delete("/:id", protect, authorizeRoles("admin"), deleteExamCategory);

module.exports = router;
