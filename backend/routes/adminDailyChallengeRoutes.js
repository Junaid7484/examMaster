const express = require("express");
const router = express.Router();

const {
  createDailyChallenge,
  getAllDailyChallenges,
  updateDailyChallengeStatus,
  deleteDailyChallenge,
  updateDailyChallenge,
} = require("../controllers/dailyChallengeController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("admin"));

router.get("/", getAllDailyChallenges);

router.post("/", createDailyChallenge);

// Edit a challenge
router.patch("/:challengeId", updateDailyChallenge);

// Activate / deactivate
router.patch("/:challengeId/status", updateDailyChallengeStatus);

// Delete a challenge
router.delete("/:challengeId", deleteDailyChallenge);

module.exports = router;
