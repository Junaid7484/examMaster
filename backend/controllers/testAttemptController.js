const mongoose = require("mongoose");
const Test = require("../models/Test");
const TestAttempt = require("../models/TestAttempt");
const Notification = require("../models/Notification");
const Payment = require("../models/Payment");
const Student = require("../models/Student");

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

// Return questions without correct answers or explanations.
const getSafeQuestions = (questions) => {
  return questions.map((question) => ({
    _id: question._id,
    questionText: question.questionText,
    options: question.options,
    marks: question.marks,
    negativeMarks: question.negativeMarks,
  }));
};

// Escape special characters before using a search term in a regex.
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Safely validate pagination values.
const getPagination = (query, defaultLimit = 10, maxLimit = 50) => {
  const rawPage = query.page;
  const rawLimit = query.limit;

  if (
    (rawPage !== undefined &&
      (typeof rawPage !== "string" || !/^\d+$/.test(rawPage))) ||
    (rawLimit !== undefined &&
      (typeof rawLimit !== "string" || !/^\d+$/.test(rawLimit)))
  ) {
    return null;
  }

  const page = rawPage === undefined ? 1 : Number(rawPage);
  const requestedLimit =
    rawLimit === undefined ? defaultLimit : Number(rawLimit);

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 1000000 ||
    !Number.isSafeInteger(requestedLimit) ||
    requestedLimit < 1
  ) {
    return null;
  }

  return {
    page,
    limit: Math.min(requestedLimit, maxLimit),
  };
};

// --------------------------------------------------
// PUBLIC LEADERBOARD
// --------------------------------------------------

// @desc    Get public leaderboard from actual completed test results
// @route   GET /api/attempts/leaderboard
// @access  Public
const getLeaderboard = async (req, res) => {
  try {
    const results = await TestAttempt.aggregate([
      {
        $match: {
          status: { $in: ["submitted", "expired"] },
          "answers.0": { $exists: true },
        },
      },
      {
        $group: {
          _id: "$student",
          averagePercentage: { $avg: "$percentage" },
          bestPercentage: { $max: "$percentage" },
          totalAttempts: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: Student.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "student",
        },
      },
      {
        $unwind: "$student",
      },
      {
        $match: {
          "student.isActive": true,
          "student.role": "student",
        },
      },
      {
        $sort: {
          averagePercentage: -1,
          totalAttempts: -1,
          bestPercentage: -1,
          "student.name": 1,
        },
      },
      {
        $project: {
          _id: 0,
          id: "$student._id",
          name: "$student.name",
          score: { $round: ["$averagePercentage", 2] },
          totalAttempts: 1,
          bestScore: { $round: ["$bestPercentage", 2] },
        },
      },
    ]);

    const students = results.map((student, index) => ({
      ...student,
      rank: index + 1,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalStudents: students.length,
        students,
      },
    });
  } catch (error) {
    console.error("Get Leaderboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch leaderboard.",
    });
  }
};

// --------------------------------------------------
// START TEST
// --------------------------------------------------

// @desc    Start a test
// @route   POST /api/attempts/start/:testId
// @access  Student
const startTest = async (req, res) => {
  try {
    const { testId } = req.params;

    if (!mongoose.isValidObjectId(testId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findOne({
      _id: testId,
      status: "published",
      isActive: true,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found or unavailable.",
      });
    }

    // Paid tests require a successful payment that has not been refunded.
    if (test.accessType === "paid") {
      const verifiedPayment = await Payment.exists({
        student: req.student._id,
        test: test._id,
        status: "paid",
        refundStatus: { $ne: "processed" },
      });

      if (!verifiedPayment) {
        return res.status(403).json({
          success: false,
          message: "Payment is required before you can start this test.",
          paymentRequired: true,
        });
      }
    }

    // Check whether the student already has an active attempt.
    let attempt = await TestAttempt.findOne({
      student: req.student._id,
      test: test._id,
      status: "in-progress",
    });

    if (attempt) {
      const elapsedSeconds = Math.floor(
        (Date.now() - new Date(attempt.startedAt).getTime()) / 1000,
      );

      const allowedSeconds = attempt.duration * 60;

      if (elapsedSeconds >= allowedSeconds) {
        attempt.status = "expired";
        attempt.timeTaken = allowedSeconds;
        attempt.submittedAt = new Date();

        await attempt.save();

        attempt = null;
      }
    }

    // Reuse an existing valid attempt.
    if (attempt) {
      return res.status(200).json({
        success: true,
        message: "Resuming your existing test attempt.",
        attemptId: attempt._id,
        duration: test.duration,
        startedAt: attempt.startedAt,
        questions: getSafeQuestions(test.questions),
      });
    }

    const totalMarks = test.questions.reduce(
      (total, question) => total + question.marks,
      0,
    );

    attempt = await TestAttempt.create({
      student: req.student._id,
      test: test._id,
      totalQuestions: test.questions.length,
      totalMarks,
      passingPercentage: test.passingPercentage,
      duration: test.duration,
      startedAt: new Date(),
      status: "in-progress",
    });

    return res.status(201).json({
      success: true,
      message: "Test started successfully.",
      attemptId: attempt._id,
      duration: test.duration,
      startedAt: attempt.startedAt,
      questions: getSafeQuestions(test.questions),
    });
  } catch (error) {
    console.error("Start Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start test.",
    });
  }
};

// --------------------------------------------------
// SUBMIT TEST
// --------------------------------------------------

// @desc    Submit test answers and calculate result
// @route   POST /api/attempts/submit/:attemptId
// @access  Student
const submitTest = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body || {};

    if (!mongoose.isValidObjectId(attemptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt ID.",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be provided as an array.",
      });
    }

    const attempt = await TestAttempt.findOne({
      _id: attemptId,
      student: req.student._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Test attempt not found.",
      });
    }

    if (attempt.status !== "in-progress") {
      return res.status(400).json({
        success: false,
        message: "This test has already been submitted or expired.",
      });
    }

    const test = await Test.findById(attempt.test);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Associated test not found.",
      });
    }

    // Validate submitted question IDs and prevent duplicate answers.
    const questionMap = new Map(
      test.questions.map((question) => [question._id.toString(), question]),
    );

    const submittedIds = new Set();

    for (const answer of answers) {
      // Reject null, arrays, and other malformed answer values.
      if (!answer || typeof answer !== "object" || Array.isArray(answer)) {
        return res.status(400).json({
          success: false,
          message: "Invalid answer format.",
        });
      }

      if (typeof answer.questionId !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid question ID.",
        });
      }

      const questionId = answer.questionId;

      if (
        !mongoose.isValidObjectId(questionId) ||
        !questionMap.has(questionId)
      ) {
        return res.status(400).json({
          success: false,
          message: "One or more submitted question IDs are invalid.",
        });
      }

      if (submittedIds.has(questionId)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate answers for a question are not allowed.",
        });
      }

      submittedIds.add(questionId);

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
          message: "A submitted option is invalid.",
        });
      }
    }

    const elapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - new Date(attempt.startedAt).getTime()) / 1000),
    );

    const allowedSeconds = attempt.duration * 60;
    const isExpired = elapsedSeconds >= allowedSeconds;

    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unansweredQuestions = 0;
    let obtainedMarks = 0;

    // Calculate every answer using the correct answer stored in MongoDB.
    const gradedAnswers = test.questions.map((question) => {
      const submittedAnswer = answers.find(
        (answer) => answer.questionId === question._id.toString(),
      );

      const selectedOption = submittedAnswer?.selectedOption ?? null;

      if (selectedOption === null) {
        unansweredQuestions++;

        return {
          questionId: question._id,
          selectedOption: null,
          isCorrect: false,
          marksObtained: 0,
        };
      }

      const isCorrect = selectedOption === question.correctAnswer;

      let marksObtainedForQuestion = 0;

      if (isCorrect) {
        correctAnswers++;
        marksObtainedForQuestion = question.marks;
      } else {
        incorrectAnswers++;
        marksObtainedForQuestion = -question.negativeMarks;
      }

      obtainedMarks += marksObtainedForQuestion;

      return {
        questionId: question._id,
        selectedOption,
        isCorrect,
        marksObtained: marksObtainedForQuestion,
      };
    });

    // Prevent a negative final score.
    obtainedMarks = Math.max(0, obtainedMarks);

    const percentage =
      attempt.totalMarks > 0
        ? Number(((obtainedMarks / attempt.totalMarks) * 100).toFixed(2))
        : 0;

    const isPassed = percentage >= attempt.passingPercentage;

    attempt.answers = gradedAnswers;
    attempt.attemptedQuestions = correctAnswers + incorrectAnswers;
    attempt.correctAnswers = correctAnswers;
    attempt.incorrectAnswers = incorrectAnswers;
    attempt.unansweredQuestions = unansweredQuestions;
    attempt.obtainedMarks = obtainedMarks;
    attempt.percentage = percentage;
    attempt.isPassed = isPassed;
    attempt.timeTaken = Math.min(elapsedSeconds, allowedSeconds);
    attempt.submittedAt = new Date();
    attempt.status = isExpired ? "expired" : "submitted";

    // Save the result first.
    await attempt.save();

    // Automatically notify the student after the result is saved.
    // Notification failure must not affect the test result.
    try {
      const resultStatus = isPassed ? "passed" : "did not pass";

      await Notification.create({
        student: req.student._id,
        title: "Your test result is ready!",
        message: `You completed "${test.title}" and scored ${percentage}%. You ${resultStatus} the test.`,
        type: "result",
        link: "/student/performance",
        readBy: [],
        dismissedBy: [],
        isActive: true,
      });
    } catch (notificationError) {
      console.error("Test Result Notification Error:", notificationError);
    }

    return res.status(200).json({
      success: true,
      message: isExpired
        ? "Time expired. Your submitted answers have been evaluated."
        : "Test submitted successfully.",
      result: {
        attemptId: attempt._id,
        totalQuestions: attempt.totalQuestions,
        attemptedQuestions: attempt.attemptedQuestions,
        correctAnswers: attempt.correctAnswers,
        incorrectAnswers: attempt.incorrectAnswers,
        unansweredQuestions: attempt.unansweredQuestions,
        totalMarks: attempt.totalMarks,
        obtainedMarks: attempt.obtainedMarks,
        percentage: attempt.percentage,
        isPassed: attempt.isPassed,
        passingPercentage: attempt.passingPercentage,
        timeTaken: attempt.timeTaken,
        status: attempt.status,
      },
    });
  } catch (error) {
    console.error("Submit Test Error:", error);

    // Never return a successful response when submission fails.
    // The previous catch block referenced variables outside their scope.
    return res.status(500).json({
      success: false,
      message: "Unable to submit test. Please try again.",
    });
  }
};

// --------------------------------------------------
// STUDENT TEST HISTORY
// --------------------------------------------------

// @desc    Get logged-in student's test history
// @route   GET /api/attempts/my-attempts
// @access  Student
const getMyAttempts = async (req, res) => {
  try {
    const pagination = getPagination(req.query);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const { page, limit } = pagination;

    const filter = {
      student: req.student._id,
    };

    const [attempts, total] = await Promise.all([
      TestAttempt.find(filter)
        .populate("test", "title category subject difficulty")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      TestAttempt.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: attempts.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      attempts,
    });
  } catch (error) {
    console.error("Get Attempts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test history.",
    });
  }
};

// --------------------------------------------------
// STUDENT TEST RESULT DETAILS
// --------------------------------------------------

// @desc    Get one student's specific test attempt
// @route   GET /api/attempts/:attemptId
// @access  Student
const getAttemptById = async (req, res) => {
  try {
    const { attemptId } = req.params;

    if (!mongoose.isValidObjectId(attemptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt ID.",
      });
    }

    const attempt = await TestAttempt.findOne({
      _id: attemptId,
      student: req.student._id,
      status: { $in: ["submitted", "expired"] },
    })
      .populate("test", "title category subject difficulty")
      .populate("student", "name")
      .lean();

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Submitted test result not found.",
      });
    }

    return res.status(200).json({
      success: true,
      result: attempt,
    });
  } catch (error) {
    console.error("Get Attempt Result Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test result.",
    });
  }
};

// --------------------------------------------------
// ADMIN TEST ANALYTICS
// --------------------------------------------------

// @desc    Get overall test performance analytics for admin
// @route   GET /api/attempts/admin/analytics
// @access  Admin
const getAdminTestAnalytics = async (req, res) => {
  try {
    // Include only attempts that have actually been graded.
    const completedFilter = {
      status: { $in: ["submitted", "expired"] },
      "answers.0": { $exists: true },
    };

    const [overview, testPerformance] = await Promise.all([
      TestAttempt.aggregate([
        { $match: completedFilter },
        {
          $group: {
            _id: null,
            totalAttempts: { $sum: 1 },
            averageScore: { $avg: "$percentage" },
            passedAttempts: {
              $sum: { $cond: ["$isPassed", 1, 0] },
            },
            failedAttempts: {
              $sum: { $cond: ["$isPassed", 0, 1] },
            },
            totalCorrectAnswers: { $sum: "$correctAnswers" },
            totalIncorrectAnswers: { $sum: "$incorrectAnswers" },
          },
        },
      ]),

      TestAttempt.aggregate([
        { $match: completedFilter },
        {
          $group: {
            _id: "$test",
            totalAttempts: { $sum: 1 },
            averageScore: { $avg: "$percentage" },
            passedAttempts: {
              $sum: { $cond: ["$isPassed", 1, 0] },
            },
            failedAttempts: {
              $sum: { $cond: ["$isPassed", 0, 1] },
            },
          },
        },
        {
          $lookup: {
            from: Test.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "test",
          },
        },
        {
          $unwind: {
            path: "$test",
            preserveNullAndEmptyArrays: false,
          },
        },
        {
          $project: {
            _id: 0,
            testId: "$test._id",
            title: "$test.title",
            category: "$test.category",
            subject: "$test.subject",
            difficulty: "$test.difficulty",
            totalAttempts: 1,
            averageScore: { $round: ["$averageScore", 2] },
            passedAttempts: 1,
            failedAttempts: 1,
            passRate: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$passedAttempts", "$totalAttempts"] },
                    100,
                  ],
                },
                2,
              ],
            },
          },
        },
        { $sort: { totalAttempts: -1 } },
      ]),
    ]);

    const stats = overview[0] || {
      totalAttempts: 0,
      averageScore: 0,
      passedAttempts: 0,
      failedAttempts: 0,
      totalCorrectAnswers: 0,
      totalIncorrectAnswers: 0,
    };

    const passRate =
      stats.totalAttempts > 0
        ? Number(
            ((stats.passedAttempts / stats.totalAttempts) * 100).toFixed(2),
          )
        : 0;

    const failureRate =
      stats.totalAttempts > 0
        ? Number(
            ((stats.failedAttempts / stats.totalAttempts) * 100).toFixed(2),
          )
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalAttempts: stats.totalAttempts,
          averageScore: Number(stats.averageScore?.toFixed(2) || 0),
          passedAttempts: stats.passedAttempts,
          failedAttempts: stats.failedAttempts,
          passRate,
          failureRate,
          totalCorrectAnswers: stats.totalCorrectAnswers,
          totalIncorrectAnswers: stats.totalIncorrectAnswers,
        },
        mostAttemptedTests: testPerformance.slice(0, 5),
        testPerformance,
        highestScoringTests: [...testPerformance]
          .sort((a, b) => b.averageScore - a.averageScore)
          .slice(0, 5),
      },
    });
  } catch (error) {
    console.error("Admin Test Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test analytics.",
    });
  }
};

// --------------------------------------------------
// ADMIN STUDENT PERFORMANCE
// --------------------------------------------------

// @desc    Get paginated student performance for admin
// @route   GET /api/attempts/admin/student-performance
// @access  Admin
const getAdminStudentPerformance = async (req, res) => {
  try {
    const pagination = getPagination(req.query);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const { page, limit } = pagination;

    if (
      req.query.search !== undefined &&
      typeof req.query.search !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Search must be a valid text value.",
      });
    }

    const search = (req.query.search || "").trim();

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search cannot exceed 100 characters.",
      });
    }

    const filter = { role: "student" };

    if (search) {
      const escapedSearch = escapeRegex(search);

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const [students, totalStudents] = await Promise.all([
      Student.find(filter)
        .select("name email isActive profileImage createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Student.countDocuments(filter),
    ]);

    const studentIds = students.map((student) => student._id);

    const performance = await TestAttempt.aggregate([
      {
        $match: {
          student: { $in: studentIds },
          status: { $in: ["submitted", "expired"] },
          "answers.0": { $exists: true },
        },
      },
      {
        $group: {
          _id: "$student",
          totalAttempts: { $sum: 1 },
          averagePercentage: { $avg: "$percentage" },
          highestPercentage: { $max: "$percentage" },
          totalObtainedMarks: { $sum: "$obtainedMarks" },
          totalMaximumMarks: { $sum: "$totalMarks" },
          passedAttempts: {
            $sum: { $cond: ["$isPassed", 1, 0] },
          },
          failedAttempts: {
            $sum: { $cond: ["$isPassed", 0, 1] },
          },
          lastAttemptAt: { $max: "$submittedAt" },
        },
      },
    ]);

    const performanceMap = new Map(
      performance.map((item) => [item._id.toString(), item]),
    );

    const formattedStudents = students.map((student) => {
      const stats = performanceMap.get(student._id.toString());

      const totalAttempts = stats?.totalAttempts || 0;
      const passedAttempts = stats?.passedAttempts || 0;

      return {
        ...student,
        performance: {
          totalAttempts,
          averagePercentage: Number((stats?.averagePercentage || 0).toFixed(2)),
          highestPercentage: Number((stats?.highestPercentage || 0).toFixed(2)),
          totalObtainedMarks: stats?.totalObtainedMarks || 0,
          totalMaximumMarks: stats?.totalMaximumMarks || 0,
          passedAttempts,
          failedAttempts: stats?.failedAttempts || 0,
          passRate:
            totalAttempts > 0
              ? Number(((passedAttempts / totalAttempts) * 100).toFixed(2))
              : 0,
          lastAttemptAt: stats?.lastAttemptAt || null,
        },
      };
    });

    const totalPages = Math.ceil(totalStudents / limit);

    return res.status(200).json({
      success: true,
      students: formattedStudents,
      pagination: {
        currentPage: page,
        totalPages,
        totalStudents,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Admin Student Performance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student performance.",
    });
  }
};

// --------------------------------------------------
// ADMIN INDIVIDUAL STUDENT PERFORMANCE
// --------------------------------------------------

// @desc    Get an individual student's performance and test history
// @route   GET /api/attempts/admin/student-performance/:studentId
// @access  Admin
const getAdminStudentPerformanceById = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findOne({
      _id: studentId,
      role: "student",
    })
      .select("name email isActive profileImage createdAt")
      .lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const attempts = await TestAttempt.find({
      student: studentId,
      status: { $in: ["submitted", "expired"] },
      "answers.0": { $exists: true },
    })
      .populate("test", "title category subject difficulty")
      .sort({ submittedAt: -1 })
      .lean();

    const totalAttempts = attempts.length;

    const passedAttempts = attempts.filter(
      (attempt) => attempt.isPassed,
    ).length;

    const failedAttempts = totalAttempts - passedAttempts;

    const totalObtainedMarks = attempts.reduce(
      (total, attempt) => total + (attempt.obtainedMarks || 0),
      0,
    );

    const totalMaximumMarks = attempts.reduce(
      (total, attempt) => total + (attempt.totalMarks || 0),
      0,
    );

    const averagePercentage =
      totalAttempts > 0
        ? attempts.reduce(
            (total, attempt) => total + (attempt.percentage || 0),
            0,
          ) / totalAttempts
        : 0;

    const highestPercentage =
      totalAttempts > 0
        ? Math.max(...attempts.map((attempt) => attempt.percentage || 0))
        : 0;

    const totalCorrectAnswers = attempts.reduce(
      (total, attempt) => total + (attempt.correctAnswers || 0),
      0,
    );

    const totalIncorrectAnswers = attempts.reduce(
      (total, attempt) => total + (attempt.incorrectAnswers || 0),
      0,
    );

    const totalUnansweredQuestions = attempts.reduce(
      (total, attempt) => total + (attempt.unansweredQuestions || 0),
      0,
    );

    const passRate =
      totalAttempts > 0 ? (passedAttempts / totalAttempts) * 100 : 0;

    return res.status(200).json({
      success: true,
      student,
      statistics: {
        totalAttempts,
        passedAttempts,
        failedAttempts,
        averagePercentage: Number(averagePercentage.toFixed(2)),
        highestPercentage: Number(highestPercentage.toFixed(2)),
        passRate: Number(passRate.toFixed(2)),
        totalObtainedMarks,
        totalMaximumMarks,
        totalCorrectAnswers,
        totalIncorrectAnswers,
        totalUnansweredQuestions,
        lastAttemptAt: attempts[0]?.submittedAt || null,
      },
      attempts,
    });
  } catch (error) {
    console.error("Admin Student Performance Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student performance details.",
    });
  }
};

// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

module.exports = {
  startTest,
  submitTest,
  getMyAttempts,
  getAttemptById,
  getAdminTestAnalytics,
  getLeaderboard,
  getAdminStudentPerformance,
  getAdminStudentPerformanceById,
};
