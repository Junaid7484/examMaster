const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const contactRoutes = require("./routes/contactRoutes");

const {
  handleRazorpayWebhook,
} = require("./controllers/razorpayWebhookController");

const inputSecurityMiddleware = require("./middleware/inputSecurityMiddleware");

const app = express();

// Security headers
app.use(helmet());

// CORS
const allowedOrigins = [
  "http://localhost:5173",
  "https://exammaster-one.vercel.app",
  process.env.CLIENT_URL?.replace(/\/$/, ""),
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// Razorpay webhook must receive the original raw body.
// Keep this route BEFORE express.json().
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleRazorpayWebhook,
);

// Parse JSON for all other API routes.
app.use(express.json());

app.use(inputSecurityMiddleware);

// Authentication
app.use("/api/auth", authRoutes);

// Contact form - messages go directly to admin email
app.use("/api/contact", contactRoutes);

// Exam categories
app.use("/api/exam-categories", require("./routes/examCategoryRoutes"));

// Subjects
app.use("/api/subjects", require("./routes/subjectRoutes"));

// Test series
app.use("/api/test-series", require("./routes/testSeriesRoutes"));

// Chapters
app.use("/api/chapters", require("./routes/chapterRoutes"));

// Tests and attempts
app.use("/api/tests", require("./routes/testRoutes"));
app.use("/api/attempts", require("./routes/testAttemptRoutes"));

// Payments
app.use("/api/payments", require("./routes/paymentRoutes"));

// Daily challenges
app.use("/api/daily-challenges", require("./routes/dailyChallengeRoutes"));

app.use(
  "/api/admin/daily-challenges",
  require("./routes/adminDailyChallengeRoutes"),
);

// Notifications
app.use("/api/notifications", require("./routes/notificationRoutes"));

app.use(
  "/api/admin/notifications",
  require("./routes/adminNotificationRoutes"),
);

// Admin student management
app.use("/api/admin/students", require("./routes/adminStudentRoutes"));

// API health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ExamMaster API is running successfully!",
  });
});

module.exports = app;
