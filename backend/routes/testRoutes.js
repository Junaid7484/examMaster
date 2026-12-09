const express = require("express");
const multer = require("multer");

const router = express.Router();

// ======================================================
// CONTROLLERS
// ======================================================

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

// ======================================================
// MIDDLEWARE
// ======================================================

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// ======================================================
// PDF UPLOAD CONFIGURATION
// ======================================================

const uploadPDF = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024, // Maximum 10 MB
    files: 1,
    fields: 5,
    fieldSize: 16 * 1024,
    parts: 6,
    headerPairs: 100,
  },

  fileFilter: (req, file, callback) => {
    const isPDFExtension =
      typeof file.originalname === "string" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    const isPDFMimeType = file.mimetype === "application/pdf";

    if (!isPDFExtension && !isPDFMimeType) {
      return callback(new Error("Only PDF files are allowed."));
    }

    callback(null, true);
  },
});

// ======================================================
// PUBLIC TEST ROUTES
// ======================================================

// Get all published tests
router.get("/", getAllTests);

// ======================================================
// ADMIN TEST ROUTES
// Keep specific routes before dynamic routes.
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

// ======================================================
// PUBLIC DYNAMIC ROUTE
// IMPORTANT: Keep this after all specific GET routes.
// ======================================================

// Get one published test
router.get("/:id", getTestById);

// ======================================================
// ADMIN PDF EXTRACTION ROUTE
// ======================================================

router.post(
  "/extract-questions",
  protect,
  authorizeRoles("admin"),
  uploadPDF.single("pdf"),
  extractQuestionsFromPDF,
);

// ======================================================
// ADMIN CREATE TEST
// ======================================================

router.post("/", protect, authorizeRoles("admin"), createTest);

// ======================================================
// ADMIN UPDATE TEST STATUS
// ======================================================

router.patch("/:id/status", protect, authorizeRoles("admin"), updateTestStatus);

// ======================================================
// ADMIN UPDATE TEST
// ======================================================

router.patch("/:id", protect, authorizeRoles("admin"), updateTest);

// ======================================================
// ADMIN DELETE TEST
// ======================================================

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
