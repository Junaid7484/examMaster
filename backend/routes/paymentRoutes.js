const express = require("express");

const {
  createPaymentOrder,
  verifyPayment,
  getMyPayments,
  getAdminPayments,
  getAdminPaymentStatistics,
  getAdminPaymentById,
  processAdminRefund,
} = require("../controllers/paymentController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// All payment routes require authentication.
router.use(protect);

// ==========================================
// STUDENT PAYMENT ROUTES
// ==========================================

// Create Razorpay order.
router.post(
  "/create-order/:testId",
  authorizeRoles("student"),
  createPaymentOrder,
);

// Verify Razorpay payment.
router.post("/verify", authorizeRoles("student"), verifyPayment);

// Student payment history.
router.get("/my-payments", authorizeRoles("student"), getMyPayments);

// ==========================================
// ADMIN PAYMENT ROUTES
// ==========================================

// Statistics — keep before dynamic payment ID routes.
router.get(
  "/admin/statistics",
  authorizeRoles("admin"),
  getAdminPaymentStatistics,
);

// All payments.
router.get("/admin", authorizeRoles("admin"), getAdminPayments);

// Individual payment details.
router.get("/admin/:paymentId", authorizeRoles("admin"), getAdminPaymentById);

// Initiate full refund.
router.post(
  "/admin/:paymentId/refund",
  authorizeRoles("admin"),
  processAdminRefund,
);

module.exports = router;
