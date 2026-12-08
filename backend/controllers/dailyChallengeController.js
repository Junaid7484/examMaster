const mongoose = require("mongoose");

const DailyChallenge = require("../models/DailyChallenge");
const DailyChallengeAttempt = require("../models/DailyChallengeAttempt");
const Notification = require("../models/Notification");

// Get today's date range using UTC calendar date.
const getTodayRange = () => {
  const now = new Date();

  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

// Hide correct answers from students.
const sanitizeChallenge = (challenge) => {
  const data = challenge.toObject();

  data.questions = data.questions.map((question) => {
    const item = question.toObject();

    delete item.correctAnswer;
    delete item.explanation;

    return item;
  });

  return data;
};

// Notify a student after successful daily challenge completion.
const notifyChallengeCompleted = async (studentId, challenge, result) => {
  try {
    await Notification.create({
      student: studentId,
      title: "Daily Challenge Completed!",
      message: `You completed "${challenge.title}" and scored ${result.percentage}%. Check your challenge history to review your result.`,
      type: "challenge",
      link: "/student/daily-challenge/history",
      readBy: [],
      dismissedBy: [],
      isActive: true,
    });
  } catch (error) {
    // Notification failure must not affect the saved challenge result.
    console.error("Daily Challenge Notification Error:", error);
  }
};

// Notify all students when a new daily challenge is created.
const notifyNewDailyChallenge = async (challenge) => {
  try {
    const challengeDate = challenge.date.toISOString().slice(0, 10);

    await Notification.create({
      student: null,
      title: "New Daily Challenge!",
      message: `A new Daily Challenge "${challenge.title}" has been added for ${challengeDate}. Visit the Daily Challenge page for details.`,
      type: "challenge",
      link: "/student/daily-challenge",
      readBy: [],
      dismissedBy: [],
      isActive: true,
    });
  } catch (error) {
    // Notification failure must not affect challenge creation.
    console.error("New Daily Challenge Notification Error:", error);
  }
};

// GET today's challenge
const getTodayChallenge = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const challenge = await DailyChallenge.findOne({
      date: { $gte: start, $lt: end },
      isActive: true,
    }).lean();

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "No daily challenge is available today.",
      });
    }

    const existingAttempt = await DailyChallengeAttempt.findOne({
      student: req.student._id,
      challenge: challenge._id,
    }).select("_id percentage obtainedMarks completedAt");

    const safeChallenge = {
      ...challenge,
      questions: challenge.questions.map((question) => {
        const { correctAnswer, explanation, ...safeQuestion } = question;

        return safeQuestion;
      }),
      alreadyAttempted: Boolean(existingAttempt),
      previousResult: existingAttempt || null,
    };

    return res.status(200).json({
      success: true,
      challenge: safeChallenge,
    });
  } catch (error) {
    console.error("Get Daily Challenge Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch today's challenge.",
    });
  }
};

// Submit daily challenge answers
const submitDailyChallenge = async (req, res) => {
  try {
    const { challengeId } = req.params;
    const { answers } = req.body;

    if (!mongoose.isValidObjectId(challengeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challenge ID.",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be provided as an array.",
      });
    }

    const challenge = await DailyChallenge.findOne({
      _id: challengeId,
      isActive: true,
    });

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Daily challenge not found.",
      });
    }

    const { start, end } = getTodayRange();

    if (challenge.date < start || challenge.date >= end) {
      return res.status(400).json({
        success: false,
        message: "This challenge is not available today.",
      });
    }

    const existingAttempt = await DailyChallengeAttempt.findOne({
      student: req.student._id,
      challenge: challengeId,
    });

    if (existingAttempt) {
      return res.status(409).json({
        success: false,
        message: "You have already completed today's challenge.",
      });
    }

    const questionMap = new Map(
      challenge.questions.map((question) => [
        question._id.toString(),
        question,
      ]),
    );

    const submittedMap = new Map();

    for (const answer of answers) {
      if (!answer || !mongoose.isValidObjectId(answer.questionId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid question ID in submitted answers.",
        });
      }

      const questionId = answer.questionId.toString();

      if (submittedMap.has(questionId) || !questionMap.has(questionId)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate or unknown question submitted.",
        });
      }

      const question = questionMap.get(questionId);
      const selectedOption = answer.selectedOption;

      if (
        selectedOption !== null &&
        selectedOption !== undefined &&
        (!Number.isInteger(selectedOption) ||
          selectedOption < 0 ||
          selectedOption >= question.options.length)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid answer option.",
        });
      }

      submittedMap.set(questionId, selectedOption ?? null);
    }

    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unansweredQuestions = 0;
    let obtainedMarks = 0;
    let totalMarks = 0;

    const evaluatedAnswers = challenge.questions.map((question) => {
      const questionId = question._id.toString();

      const selectedOption = submittedMap.has(questionId)
        ? submittedMap.get(questionId)
        : null;

      const isCorrect =
        selectedOption !== null && selectedOption === question.correctAnswer;

      const marks = Number(question.marks || 1);

      totalMarks += marks;

      if (selectedOption === null) {
        unansweredQuestions++;
      } else if (isCorrect) {
        correctAnswers++;
        obtainedMarks += marks;
      } else {
        incorrectAnswers++;
      }

      return {
        questionId: question._id,
        selectedOption,
        isCorrect,
        marksObtained: isCorrect ? marks : 0,
      };
    });

    const totalQuestions = challenge.questions.length;

    const percentage =
      totalMarks > 0
        ? Number(((obtainedMarks / totalMarks) * 100).toFixed(2))
        : 0;

    // Save the student's attempt first.
    // The unique student + challenge index prevents duplicate attempts.
    const attempt = await DailyChallengeAttempt.create({
      student: req.student._id,
      challenge: challengeId,
      answers: evaluatedAnswers,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      unansweredQuestions,
      totalMarks,
      obtainedMarks,
      percentage,
      completedAt: new Date(),
    });

    // Notify the student only after the attempt is successfully saved.
    await notifyChallengeCompleted(req.student._id, challenge, {
      percentage,
      obtainedMarks,
      totalMarks,
    });

    return res.status(201).json({
      success: true,
      message: "Daily challenge submitted successfully.",
      result: {
        attemptId: attempt._id,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        unansweredQuestions,
        totalMarks,
        obtainedMarks,
        percentage,
        completedAt: attempt.completedAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already completed this daily challenge.",
      });
    }

    console.error("Submit Daily Challenge Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit daily challenge.",
    });
  }
};

// Get student's daily challenge history
const getMyChallengeHistory = async (req, res) => {
  try {
    const attempts = await DailyChallengeAttempt.find({
      student: req.student._id,
    })
      .populate("challenge", "title category difficulty date")
      .sort({ completedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: attempts.length,
      attempts,
    });
  } catch (error) {
    console.error("Get Challenge History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch challenge history.",
    });
  }
};

// ADMIN: Create a daily challenge
const createDailyChallenge = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      category,
      difficulty,
      duration,
      questions,
    } = req.body;

    if (
      !title?.trim() ||
      !category?.trim() ||
      !date ||
      !duration ||
      !Array.isArray(questions) ||
      questions.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required challenge details.",
      });
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid challenge date.",
      });
    }

    // Normalize challenge date to UTC midnight.
    const challengeDate = new Date(
      Date.UTC(
        parsedDate.getUTCFullYear(),
        parsedDate.getUTCMonth(),
        parsedDate.getUTCDate(),
      ),
    );

    const durationValue = Number(duration);

    if (
      !Number.isInteger(durationValue) ||
      durationValue < 1 ||
      durationValue > 300
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration must be between 1 and 300 minutes.",
      });
    }

    const allowedDifficulties = ["Beginner", "Intermediate", "Advanced"];
    const selectedDifficulty = difficulty || "Beginner";

    if (!allowedDifficulties.includes(selectedDifficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challenge difficulty.",
      });
    }

    // Validate questions.
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];

      if (
        !question.questionText?.trim() ||
        !Array.isArray(question.options) ||
        question.options.length < 2 ||
        question.options.length > 6
      ) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1} must have text and between 2 and 6 options.`,
        });
      }

      if (
        question.options.some(
          (option) => typeof option !== "string" || !option.trim(),
        )
      ) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1} contains an invalid option.`,
        });
      }

      if (
        !Number.isInteger(question.correctAnswer) ||
        question.correctAnswer < 0 ||
        question.correctAnswer >= question.options.length
      ) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1} has an invalid correct answer.`,
        });
      }

      if (
        question.marks !== undefined &&
        (!Number.isFinite(Number(question.marks)) || Number(question.marks) < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1} has invalid marks.`,
        });
      }
    }

    // Prevent duplicate challenges for the same date.
    const existingChallenge = await DailyChallenge.findOne({
      date: challengeDate,
    });

    if (existingChallenge) {
      return res.status(409).json({
        success: false,
        message: "A challenge already exists for this date.",
      });
    }

    const challenge = await DailyChallenge.create({
      title: title.trim(),
      description: description?.trim() || "",
      date: challengeDate,
      category: category.trim(),
      difficulty: selectedDifficulty,
      duration: durationValue,
      questions: questions.map((question) => ({
        questionText: question.questionText.trim(),
        options: question.options.map((option) => option.trim()),
        correctAnswer: question.correctAnswer,
        explanation: question.explanation?.trim() || "",
        marks: question.marks === undefined ? 1 : Number(question.marks),
      })),
      isActive: true,
      createdBy: req.student._id,
    });

    // Notify all students after successful challenge creation.
    await notifyNewDailyChallenge(challenge);

    return res.status(201).json({
      success: true,
      message: "Daily challenge created successfully.",
      challenge: {
        _id: challenge._id,
        title: challenge.title,
        description: challenge.description,
        date: challenge.date,
        category: challenge.category,
        difficulty: challenge.difficulty,
        duration: challenge.duration,
        totalQuestions: challenge.questions.length,
        isActive: challenge.isActive,
      },
    });
  } catch (error) {
    console.error("Create Daily Challenge Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create daily challenge.",
    });
  }
};

// ADMIN: Update a daily challenge
const updateDailyChallenge = async (req, res) => {
  try {
    const { challengeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(challengeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challenge ID.",
      });
    }

    const challenge = await DailyChallenge.findById(challengeId);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Daily challenge not found.",
      });
    }

    const {
      title,
      description,
      date,
      category,
      difficulty,
      duration,
      questions,
    } = req.body;

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Challenge title is required.",
        });
      }

      challenge.title = title.trim();
    }

    if (description !== undefined) {
      challenge.description = description;
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid challenge date.",
        });
      }

      parsedDate.setUTCHours(0, 0, 0, 0);
      challenge.date = parsedDate;
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category is required.",
        });
      }

      challenge.category = category.trim();
    }

    if (difficulty !== undefined) {
      const allowedDifficulties = ["Beginner", "Intermediate", "Advanced"];

      if (!allowedDifficulties.includes(difficulty)) {
        return res.status(400).json({
          success: false,
          message: "Invalid difficulty level.",
        });
      }

      challenge.difficulty = difficulty;
    }

    if (duration !== undefined) {
      const parsedDuration = Number(duration);

      if (
        !Number.isInteger(parsedDuration) ||
        parsedDuration < 1 ||
        parsedDuration > 300
      ) {
        return res.status(400).json({
          success: false,
          message: "Duration must be between 1 and 300 minutes.",
        });
      }

      challenge.duration = parsedDuration;
    }

    if (questions !== undefined) {
      if (!Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one question is required.",
        });
      }

      // Protect historical results from being changed.
      const existingAttempts = await DailyChallengeAttempt.countDocuments({
        challenge: challengeId,
      });

      if (existingAttempts > 0) {
        return res.status(409).json({
          success: false,
          message:
            "Questions cannot be changed because students have already attempted this challenge. You can still edit its title, description, date, category, difficulty and duration.",
        });
      }

      const validatedQuestions = [];

      for (const question of questions) {
        if (
          typeof question.questionText !== "string" ||
          !question.questionText.trim()
        ) {
          return res.status(400).json({
            success: false,
            message: "Every question must have question text.",
          });
        }

        if (
          !Array.isArray(question.options) ||
          question.options.length < 2 ||
          question.options.length > 6
        ) {
          return res.status(400).json({
            success: false,
            message: "Each question must have between 2 and 6 options.",
          });
        }

        const options = question.options.map((option) => String(option).trim());

        if (options.some((option) => !option)) {
          return res.status(400).json({
            success: false,
            message: "Options cannot be empty.",
          });
        }

        const correctAnswer = Number(question.correctAnswer);

        if (
          !Number.isInteger(correctAnswer) ||
          correctAnswer < 0 ||
          correctAnswer >= options.length
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid correct answer.",
          });
        }

        const marks = Number(question.marks ?? 1);

        if (!Number.isFinite(marks) || marks < 0) {
          return res.status(400).json({
            success: false,
            message: "Question marks cannot be negative.",
          });
        }

        validatedQuestions.push({
          questionText: question.questionText.trim(),
          options,
          correctAnswer,
          explanation: question.explanation || "",
          marks,
        });
      }

      challenge.questions = validatedQuestions;
    }

    await challenge.save();

    return res.status(200).json({
      success: true,
      message: "Daily challenge updated successfully.",
      challenge,
    });
  } catch (error) {
    console.error("Update daily challenge error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update daily challenge.",
    });
  }
};

// ADMIN: Get all daily challenges
const getAllDailyChallenges = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const [challenges, total] = await Promise.all([
      DailyChallenge.find()
        .select("-questions.correctAnswer")
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("createdBy", "name email")
        .lean(),

      DailyChallenge.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      challenges,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get admin daily challenges error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch daily challenges.",
    });
  }
};

// ADMIN: Activate or deactivate a daily challenge
const updateDailyChallengeStatus = async (req, res) => {
  try {
    const { challengeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(challengeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challenge ID.",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const challenge = await DailyChallenge.findByIdAndUpdate(
      challengeId,
      { isActive },
      { new: true, runValidators: true },
    ).select("-questions.correctAnswer");

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Daily challenge not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Daily challenge ${
        isActive ? "activated" : "deactivated"
      } successfully.`,
      challenge,
    });
  } catch (error) {
    console.error("Update daily challenge status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update challenge status.",
    });
  }
};

// ADMIN: Delete a daily challenge
const deleteDailyChallenge = async (req, res) => {
  try {
    const { challengeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(challengeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid challenge ID.",
      });
    }

    const challenge = await DailyChallenge.findById(challengeId);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Daily challenge not found.",
      });
    }

    const attemptCount = await DailyChallengeAttempt.countDocuments({
      challenge: challengeId,
    });

    if (attemptCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This challenge has student attempts and cannot be deleted. Deactivate it instead.",
      });
    }

    await DailyChallenge.findByIdAndDelete(challengeId);

    return res.status(200).json({
      success: true,
      message: "Daily challenge deleted successfully.",
    });
  } catch (error) {
    console.error("Delete daily challenge error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete daily challenge.",
    });
  }
};

module.exports = {
  getTodayChallenge,
  submitDailyChallenge,
  getMyChallengeHistory,
  createDailyChallenge,
  getAllDailyChallenges,
  updateDailyChallengeStatus,
  deleteDailyChallenge,
  updateDailyChallenge,
};
