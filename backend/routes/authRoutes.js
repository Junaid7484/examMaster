const express = require("express");
const router = express.Router();

const {
  registerStudent,
  loginStudent,
  getMe,
  updateMyProfile,
  changeStudentPassword,
} = require("../controllers/authController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const {
  loginLimiter,
  registerLimiter,
} = require("../middleware/rateLimitMiddleware");

// Public authentication routes with rate limiting
router.post("/register", registerLimiter, registerStudent);
router.post("/login", loginLimiter, loginStudent);

// Protected profile routes
router.get("/me", protect, authorizeRoles("student", "admin"), getMe);

router.patch("/me", protect, authorizeRoles("student"), updateMyProfile);

router.patch(
  "/change-password",
  protect,
  authorizeRoles("student"),
  changeStudentPassword,
);

module.exports = router;
