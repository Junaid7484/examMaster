const express = require("express");
const router = express.Router();

const {
  getTodayChallenge,
  submitDailyChallenge,
  getMyChallengeHistory,
} = require("../controllers/dailyChallengeController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("student"));

router.get("/today", getTodayChallenge);

router.get("/history", getMyChallengeHistory);

router.post("/:challengeId/submit", submitDailyChallenge);

module.exports = router;
