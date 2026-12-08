const path = require("path");

// ======================================================
// LOAD ENVIRONMENT VARIABLES
// ======================================================

const dotenvResult = require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
});

// Use .env value if ADMIN_EMAIL is missing or empty.
// Preserve a valid environment variable supplied by hosting.
if (
  !process.env.ADMIN_EMAIL?.trim() &&
  dotenvResult.parsed?.ADMIN_EMAIL?.trim()
) {
  process.env.ADMIN_EMAIL = dotenvResult.parsed.ADMIN_EMAIL.trim();
}

// Safe configuration diagnostic
console.log(
  "Admin email configuration loaded:",
  Boolean(process.env.ADMIN_EMAIL?.trim()),
);

// ======================================================
// IMPORTS
// ======================================================

const mongoose = require("mongoose");
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

let server;
let isShuttingDown = false;

// ======================================================
// GRACEFUL SHUTDOWN
// ======================================================

const shutdownServer = async (signal) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down ExamMaster...`);

  try {
    // Stop accepting new HTTP connections.
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    // Close MongoDB connection.
    await mongoose.disconnect();

    console.log("ExamMaster shut down successfully.");

    process.exit(0);
  } catch (error) {
    console.error("Graceful shutdown failed:", error.message);
    process.exit(1);
  }
};

// ======================================================
// START SERVER
// ======================================================

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`ExamMaster server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

// ======================================================
// PROCESS SIGNAL HANDLERS
// ======================================================

process.on("SIGINT", () => {
  shutdownServer("SIGINT");
});

process.on("SIGTERM", () => {
  shutdownServer("SIGTERM");
});

// ======================================================
// RUN SERVER
// ======================================================

startServer();
