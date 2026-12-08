const express = require("express");
const router = express.Router();

const {
  getAllStudents,
  getStudentById,
  updateStudentStatus,
} = require("../controllers/adminStudentController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All routes require an authenticated admin.
router.use(protect, authorizeRoles("admin"));

router.get("/", getAllStudents);
router.get("/:studentId", getStudentById);
router.patch("/:studentId/status", updateStudentStatus);

module.exports = router;
