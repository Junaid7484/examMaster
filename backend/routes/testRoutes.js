const express = require("express");
const multer = require("multer");
const router = express.Router();

const {
  createTest,
  extractQuestionsFromPDF,
  getAllTests,
  getTestById,
  getAdminTests,
  getAdminTestById,
  updateTest,
  updateTestStatus,
  deleteTest,
  getTestStatistics,
} = require("../controllers/testController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// ======================================================
// PDF UPLOAD CONFIGURATION
// ======================================================

const uploadPDF = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024, // Maximum 10 MB
    files: 1, // Only one PDF
    fields: 5, // Maximum text fields
    fieldSize: 16 * 1024, // Maximum 16 KB per field
    parts: 6, // Maximum multipart parts
    headerPairs: 100,
  },

  fileFilter: (req, file, callback) => {
    const isPDFExtension =
      typeof file.originalname === "string" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    const isPDFMimeType = file.mimetype === "application/pdf";

    // Accept a PDF extension or PDF MIME type.
    // The controller separately verifies the actual PDF signature.
    if (!isPDFExtension && !isPDFMimeType) {
      return callback(new Error("Only PDF files are allowed."));
    }

    callback(null, true);
  },
});

// ======================================================
// PUBLIC TEST ROUTES
// ======================================================

// Get published tests
router.get("/", getAllTests);

// ======================================================
// ADMIN TEST ROUTES
// ======================================================

// Get test statistics
router.get(
  "/admin/statistics",
  protect,
  authorizeRoles("admin"),
  getTestStatistics,
);

// Get all admin tests
router.get("/admin", protect, authorizeRoles("admin"), getAdminTests);

// Get one admin test
router.get("/admin/:id", protect, authorizeRoles("admin"), getAdminTestById);

// Get one published test
router.get("/:id", getTestById);

// Extract questions from PDF
router.post(
  "/extract-questions",
  protect,
  authorizeRoles("admin"),
  uploadPDF.single("pdf"),
  extractQuestionsFromPDF,
);

// Create test
router.post("/", protect, authorizeRoles("admin"), createTest);

// Update test status
router.patch("/:id/status", protect, authorizeRoles("admin"), updateTestStatus);

// Update test
router.patch("/:id", protect, authorizeRoles("admin"), updateTest);

// Delete test
router.delete("/:id", protect, authorizeRoles("admin"), deleteTest);

// ======================================================
// MULTER ERROR HANDLER
// ======================================================

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    let message = "Unable to upload PDF.";

    if (error.code === "LIMIT_FILE_SIZE") {
      message = "PDF size must not exceed 10 MB.";
    } else if (error.code === "LIMIT_FILE_COUNT") {
      message = "Only one PDF file can be uploaded at a time.";
    } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file field. Use the field name 'pdf'.";
    } else if (
      error.code === "LIMIT_FIELD_COUNT" ||
      error.code === "LIMIT_PART_COUNT" ||
      error.code === "LIMIT_FIELD_VALUE"
    ) {
      message = "The upload contains too much form data.";
    }

    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (error.message === "Only PDF files are allowed.") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
});

module.exports = router;
