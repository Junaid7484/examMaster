const mongoose = require("mongoose");
const Test = require("../models/Test");
const ExamCategory = require("../models/ExamCategory");
const Subject = require("../models/Subject");
const TestSeries = require("../models/TestSeries");
const Chapter = require("../models/Chapter");
const Student = require("../models/Student");
const TestAttempt = require("../models/TestAttempt");
const Payment = require("../models/Payment");
const Notification = require("../models/Notification");
const pdfParse = require("pdf-parse");
const { createWorker } = require("tesseract.js");

// ======================================================
// CONFIGURATION
// ======================================================

const MAX_PAGE_SIZE = 50;
const MAX_PAGE_NUMBER = 1000000;
const MAX_SEARCH_LENGTH = 100;
const MAX_OCR_PAGES = 50;
const MAX_QUESTIONS_PER_TEST = 200;

// ======================================================
// NOTIFICATIONS
// ======================================================

const notifyPublishedTest = async (test) => {
  try {
    await Notification.create({
      student: null,
      title: "New test available!",
      message: `"${test.title}" is now available. Visit ExamMaster and attempt the new test.`,
      type: "test",
      link: "/tests",
      readBy: [],
      dismissedBy: [],
      isActive: true,
    });
  } catch (error) {
    console.error("New Test Notification Error:", error);
  }
};

// ======================================================
// SHARED HELPERS
// ======================================================

const isValidId = (id) => mongoose.isValidObjectId(id);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPagination = (query = {}) => {
  const parsePositiveInteger = (value, fallback, maximum) => {
    if (value === undefined || value === null || value === "") {
      return fallback;
    }

    if (typeof value !== "string" || !/^\d+$/.test(value)) {
      throw new Error("Invalid pagination parameters.");
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
      throw new Error("Pagination parameters are out of range.");
    }

    return parsed;
  };

  return {
    page: parsePositiveInteger(query.page, 1, MAX_PAGE_NUMBER),
    limit: parsePositiveInteger(query.limit, 10, MAX_PAGE_SIZE),
  };
};

const validateSearch = (search) => {
  if (search === undefined || search === "") {
    return "";
  }

  if (typeof search !== "string" || search.length > MAX_SEARCH_LENGTH) {
    throw new Error("Search must be text up to 100 characters.");
  }

  return search.trim();
};

const validateOptionalString = (value, fieldName, maxLength) => {
  if (value === undefined) return;

  if (typeof value !== "string" || value.length > maxLength) {
    throw new Error(
      `${fieldName} must be text with a maximum of ${maxLength} characters.`,
    );
  }
};

const validateOptionalBoolean = (value, fieldName) => {
  if (value === undefined) return;

  if (typeof value !== "boolean") {
    throw new Error(`${fieldName} must be true or false.`);
  }
};

const applyHierarchyFilters = (query, filter) => {
  const hierarchyFields = [
    "examCategory",
    "subjectRef",
    "testSeries",
    "chapter",
  ];

  for (const field of hierarchyFields) {
    const value = query[field];

    if (value === undefined || value === "") {
      continue;
    }

    if (typeof value !== "string" || !mongoose.isValidObjectId(value)) {
      return `Invalid ${field} filter.`;
    }

    filter[field] = value;
  }

  // Backward compatibility with existing subject string filters.
  if (query.subject !== undefined) {
    if (typeof query.subject !== "string" || query.subject.length > 100) {
      return "Invalid subject filter.";
    }

    filter.subject = query.subject;
  }

  return null;
};

// ======================================================
// TEST HIERARCHY VALIDATION
// ======================================================

const resolveTestHierarchy = async (payload, existingTest = null) => {
  const fields = ["examCategory", "subjectRef", "testSeries", "chapter"];
  const values = {};

  for (const field of fields) {
    values[field] = Object.prototype.hasOwnProperty.call(payload, field)
      ? payload[field]
      : existingTest?.[field] || null;
  }

  const hasHierarchy = fields.some(
    (field) =>
      values[field] !== null &&
      values[field] !== undefined &&
      values[field] !== "",
  );

  // Keep older tests using category/subject text fully compatible.
  if (!hasHierarchy) {
    return {
      category: payload.category ?? existingTest?.category ?? "",
      subject: payload.subject ?? existingTest?.subject ?? "",
      examCategory: null,
      subjectRef: null,
      testSeries: null,
      chapter: null,
    };
  }

  if (!values.examCategory || !values.subjectRef) {
    throw new Error("Please select both an exam category and a subject.");
  }

  for (const field of fields) {
    if (values[field] && !mongoose.isValidObjectId(values[field])) {
      throw new Error(`Invalid ${field} ID.`);
    }
  }

  const [examCategory, subject] = await Promise.all([
    ExamCategory.findById(values.examCategory),
    Subject.findById(values.subjectRef),
  ]);

  if (!examCategory || !examCategory.isActive) {
    throw new Error("Selected exam category does not exist or is inactive.");
  }

  if (!subject || !subject.isActive) {
    throw new Error("Selected subject does not exist or is inactive.");
  }

  if (String(subject.examCategory) !== String(examCategory._id)) {
    throw new Error(
      "The selected subject does not belong to the selected exam category.",
    );
  }

  let selectedSeries = null;
  let selectedChapter = null;

  if (values.testSeries) {
    selectedSeries = await TestSeries.findById(values.testSeries);

    if (
      !selectedSeries ||
      !selectedSeries.isActive ||
      String(selectedSeries.examCategory) !== String(examCategory._id) ||
      String(selectedSeries.subject) !== String(subject._id)
    ) {
      throw new Error(
        "The selected test series does not belong to this subject and exam category.",
      );
    }
  }

  if (values.chapter) {
    selectedChapter = await Chapter.findById(values.chapter);

    if (
      !selectedChapter ||
      !selectedChapter.isActive ||
      String(selectedChapter.examCategory) !== String(examCategory._id) ||
      String(selectedChapter.subject) !== String(subject._id)
    ) {
      throw new Error(
        "The selected chapter does not belong to this subject and exam category.",
      );
    }
  }

  return {
    examCategory: examCategory._id,
    subjectRef: subject._id,
    testSeries: selectedSeries?._id || null,
    chapter: selectedChapter?._id || null,

    // Keep legacy fields synchronized for existing pages and filters.
    category: examCategory.name,
    subject: subject.name,
  };
};

const sanitizeTest = (test) => {
  const data = test.toObject ? test.toObject() : test;

  return {
    ...data,
    questions: (data.questions || []).map((question) => {
      const { correctAnswer, explanation, ...safeQuestion } = question;
      return safeQuestion;
    }),
  };
};

const normalizeQuestions = (questions = []) =>
  questions.map((question) => ({
    _id: question._id ? String(question._id) : null,
    questionText: question.questionText || "",
    options: (question.options || []).map((option) => String(option)),
    correctAnswer: Number(question.correctAnswer),
    explanation: question.explanation || "",
    marks: Number(question.marks ?? 1),
    negativeMarks: Number(question.negativeMarks ?? 0),
  }));

const questionsChanged = (currentQuestions, updatedQuestions) =>
  JSON.stringify(normalizeQuestions(currentQuestions)) !==
  JSON.stringify(normalizeQuestions(updatedQuestions));

// ======================================================
// PDF QUESTION EXTRACTION
// ======================================================

const extractQuestionsFromText = (text) => {
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\f/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);

  const questions = [];
  let skippedCount = 0;
  let duplicateCount = 0;

  const seenQuestions = new Set();

  let currentQuestion = null;
  let currentOption = -1;

  const questionPattern =
    /^(?:(?:Q(?:uestion)?|Que)\s*\.?\s*(\d{1,4})\s*[:.)-]?\s*|\((\d{1,4})\)\s*|(\d{1,4})[.)]\s*|(\d{1,4})\s*[-:]\s*)(.*)$/i;

  const optionPattern = /^(?:\(([A-F])\)|([A-F])[).:])\s*(.*)$/i;

  const inlineOptionPattern = /(?:^|\s)(?:\(([A-F])\)|([A-F])[).:])\s+/gi;

  const isSectionHeading = (line) =>
    /^(?:answer\s*key|answers|solutions|explanations|correct\s*answers|correct\s*options|answer\s*sheet)\b/i.test(
      line,
    );

  const normalizeForDuplicateCheck = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim()
      .replace(/\s+/g, " ");

  const saveQuestion = () => {
    if (!currentQuestion) return;

    const questionText = currentQuestion.questionText.trim();

    const options = currentQuestion.options.map((option) =>
      String(option || "").trim(),
    );

    const hasValidQuestion =
      questionText.length > 0 &&
      options.length >= 2 &&
      options.length <= 6 &&
      options.every((option) => option.length > 0 && option.length <= 500) &&
      questionText.length <= 2000;

    if (!hasValidQuestion) {
      skippedCount += 1;
      currentQuestion = null;
      currentOption = -1;
      return;
    }

    if (questions.length >= MAX_QUESTIONS_PER_TEST) {
      skippedCount += 1;
      currentQuestion = null;
      currentOption = -1;
      return;
    }

    const duplicateKey = [
      normalizeForDuplicateCheck(questionText),
      ...options.map(normalizeForDuplicateCheck),
    ].join("|");

    if (seenQuestions.has(duplicateKey)) {
      duplicateCount += 1;
      currentQuestion = null;
      currentOption = -1;
      return;
    }

    seenQuestions.add(duplicateKey);

    questions.push({
      questionText,
      options,
      correctAnswer: -1,
      explanation: "",
      marks: 1,
      negativeMarks: 0,
    });

    currentQuestion = null;
    currentOption = -1;
  };

  const appendContinuation = (value) => {
    const content = value.trim();

    if (!content || !currentQuestion) return;

    if (currentOption >= 0) {
      currentQuestion.options[currentOption] +=
        `${currentQuestion.options[currentOption] ? " " : ""}${content}`;
    } else {
      currentQuestion.questionText += `${currentQuestion.questionText ? " " : ""}${content}`;
    }
  };

  const processInlineOptions = (line) => {
    if (!currentQuestion) return false;

    const matches = [...line.matchAll(inlineOptionPattern)];

    if (matches.length < 2) return false;

    const labels = matches.map((match) => (match[1] || match[2]).toUpperCase());

    const expectedStart = String.fromCharCode(
      65 + currentQuestion.options.length,
    );

    if (labels[0] !== expectedStart) return false;

    for (let index = 0; index < labels.length; index += 1) {
      const expected = String.fromCharCode(expectedStart.charCodeAt(0) + index);

      if (labels[index] !== expected) return false;
    }

    const firstMatch = matches[0];

    appendContinuation(line.slice(0, firstMatch.index));

    for (let index = 0; index < matches.length; index += 1) {
      const match = matches[index];

      const contentStart = match.index + match[0].length;

      const contentEnd =
        index + 1 < matches.length ? matches[index + 1].index : line.length;

      const optionText = line.slice(contentStart, contentEnd).trim();

      currentQuestion.options.push(optionText);
      currentOption = currentQuestion.options.length - 1;
    }

    return true;
  };

  for (const line of lines) {
    if (isSectionHeading(line)) {
      saveQuestion();
      break;
    }

    const questionMatch = line.match(questionPattern);

    if (questionMatch) {
      saveQuestion();

      const questionContent = (questionMatch[5] || "").trim();

      currentQuestion = {
        questionText: "",
        options: [],
      };

      currentOption = -1;

      if (questionContent) {
        const hasInlineOptions = processInlineOptions(questionContent);

        if (!hasInlineOptions) {
          currentQuestion.questionText = questionContent;
        }
      }

      continue;
    }

    if (!currentQuestion) continue;

    // First check for multiple options on the same line.
    // Example: (A) Option 1 (B) Option 2
    // This must run before optionPattern.
    if (processInlineOptions(line)) {
      continue;
    }

    // Then check for a single option on its own line.
    // Example: (A) Option 1
    const optionMatch = line.match(optionPattern);

    if (optionMatch) {
      const label = (optionMatch[1] || optionMatch[2]).toUpperCase();

      const expectedLabel = String.fromCharCode(
        65 + currentQuestion.options.length,
      );

      if (label !== expectedLabel || currentQuestion.options.length >= 6) {
        skippedCount += 1;
        currentQuestion = null;
        currentOption = -1;
        continue;
      }

      currentQuestion.options.push((optionMatch[3] || "").trim());
      currentOption = currentQuestion.options.length - 1;

      continue;
    }

    appendContinuation(line);
  }

  saveQuestion();

  return {
    questions,
    skippedCount,
    duplicateCount,
  };
};

// ======================================================
// OCR FOR SCANNED PDFS
// ======================================================

const extractTextUsingOCR = async (pdfBuffer) => {
  let worker;

  try {
    const { pdf } = await import("pdf-to-img");

    worker = await createWorker("eng");

    const document = await pdf(pdfBuffer, {
      scale: 2,
    });

    let fullText = "";
    let pageCount = 0;

    for await (const pageImage of document) {
      pageCount += 1;

      if (pageCount > MAX_OCR_PAGES) {
        throw new Error(`OCR is limited to ${MAX_OCR_PAGES} pages per PDF.`);
      }

      const imageBuffer = Buffer.from(pageImage);
      const result = await worker.recognize(imageBuffer);

      fullText += `\n${result?.data?.text || ""}\n`;
    }

    return {
      text: fullText,
      pages: pageCount,
    };
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
};

// ======================================================
// EXTRACT QUESTIONS FROM PDF
// ======================================================

const extractQuestionsFromPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF question paper.",
      });
    }

    if (
      !req.file.buffer ||
      !Buffer.isBuffer(req.file.buffer) ||
      req.file.buffer.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "The uploaded PDF file is empty.",
      });
    }

    const pdfSignature = req.file.buffer.subarray(0, 5).toString();

    if (pdfSignature !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "The uploaded file is not a valid PDF.",
      });
    }

    const parsedPDF = await pdfParse(req.file.buffer);

    let extractedText = parsedPDF.text || "";
    let result = extractQuestionsFromText(extractedText);

    let usedOCR = false;
    let pages = parsedPDF.numpages || 0;

    if (pages > MAX_OCR_PAGES && !result.questions.length) {
      return res.status(422).json({
        success: false,
        message: `This scanned PDF has too many pages. OCR is limited to ${MAX_OCR_PAGES} pages.`,
        pages,
      });
    }

    if (!result.questions.length) {
      console.log("No MCQs found using normal PDF extraction. Starting OCR...");

      usedOCR = true;

      const ocrResult = await extractTextUsingOCR(req.file.buffer);

      extractedText = ocrResult.text;
      pages = ocrResult.pages || pages;

      result = extractQuestionsFromText(extractedText);
    }

    const { questions, skippedCount, duplicateCount } = result;

    if (!questions.length) {
      return res.status(422).json({
        success: false,
        message:
          "No complete multiple-choice questions could be identified. Check that the PDF contains numbered questions and lettered options such as A, B, C and D.",
        skippedCount,
        duplicateCount,
        usedOCR,
        pages,
      });
    }

    const warnings = [];

    if (skippedCount > 0) {
      warnings.push(
        `${skippedCount} incomplete, oversized or incorrectly formatted question entries were skipped.`,
      );
    }

    if (duplicateCount > 0) {
      warnings.push(`${duplicateCount} duplicate questions were ignored.`);
    }

    if (usedOCR) {
      warnings.push(
        "OCR was used to read the scanned PDF. Review extracted text for recognition mistakes.",
      );
    }

    return res.status(200).json({
      success: true,
      message: `${questions.length} questions extracted successfully. Review the questions and select their correct answers.`,
      count: questions.length,
      questions,
      skippedCount,
      duplicateCount,
      requiresAnswerReview: true,
      usedOCR,
      pages,
      warning: warnings.join(" "),
    });
  } catch (error) {
    console.error("PDF Question Extraction Error:", error);

    const isOcrLimit = error.message?.includes("OCR is limited");

    return res.status(isOcrLimit ? 422 : 500).json({
      success: false,
      message: isOcrLimit
        ? error.message
        : "Unable to process this PDF. Check the PDF and OCR dependencies, then try again.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ======================================================
// CREATE TEST
// ======================================================

const createTest = async (req, res) => {
  try {
    const body = req.body || {};

    const {
      title,
      description,
      category,
      subject,
      examCategory,
      subjectRef,
      testSeries,
      chapter,
      difficulty,
      duration,
      questions,
      passingPercentage,
      accessType,
      price,
      status,
      shuffleQuestions,
      showExplanations,
    } = body;

    const hasHierarchy = Boolean(
      examCategory || subjectRef || testSeries || chapter,
    );

    if (
      typeof title !== "string" ||
      !title.trim() ||
      (!hasHierarchy && (typeof category !== "string" || !category.trim())) ||
      duration === undefined ||
      !Array.isArray(questions) ||
      questions.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, category (or exam hierarchy), duration and questions are required.",
      });
    }

    validateOptionalString(description, "Description", 2000);
    validateOptionalString(subject, "Subject", 100);

    validateOptionalBoolean(shuffleQuestions, "Shuffle questions");
    validateOptionalBoolean(showExplanations, "Show explanations");

    if (questions.length > MAX_QUESTIONS_PER_TEST) {
      return res.status(400).json({
        success: false,
        message: `A test cannot contain more than ${MAX_QUESTIONS_PER_TEST} questions.`,
      });
    }

    const hierarchy = await resolveTestHierarchy({
      category,
      subject,
      examCategory,
      subjectRef,
      testSeries,
      chapter,
    });

    const test = await Test.create({
      title,
      description,
      ...hierarchy,
      difficulty,
      duration,
      questions,
      passingPercentage,
      accessType,
      price,
      status,
      shuffleQuestions,
      showExplanations,
      createdBy: req.student._id,
    });

    if (test.status === "published") {
      await notifyPublishedTest(test);
    }

    return res.status(201).json({
      success: true,
      message: "Test created successfully.",
      test,
    });
  } catch (error) {
    console.error("Create Test Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// GET ALL PUBLISHED TESTS
// ======================================================

const getAllTests = async (req, res) => {
  try {
    const {
      category,
      difficulty,
      accessType,
      examCategory,
      subjectRef,
      testSeries,
      chapter,
    } = req.query;

    const { page, limit } = getPagination(req.query);
    const search = validateSearch(req.query.search);

    const filter = {
      status: "published",
      isActive: true,
    };

    // Legacy category filter
    if (category !== undefined) {
      if (typeof category !== "string" || category.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }

      filter.category = category;
    }

    // Hierarchy ID filters
    const hierarchyFilters = {
      examCategory,
      subjectRef,
      testSeries,
      chapter,
    };

    for (const [field, value] of Object.entries(hierarchyFilters)) {
      if (value === undefined || value === "") continue;

      if (typeof value !== "string" || !mongoose.isValidObjectId(value)) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field} filter.`,
        });
      }

      filter[field] = value;
    }

    // Difficulty filter
    if (difficulty !== undefined) {
      if (
        typeof difficulty !== "string" ||
        !["Beginner", "Intermediate", "Advanced"].includes(difficulty)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid difficulty filter.",
        });
      }

      filter.difficulty = difficulty;
    }

    // Free / paid filter
    if (accessType !== undefined) {
      if (
        typeof accessType !== "string" ||
        !["free", "paid"].includes(accessType)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid access type filter.",
        });
      }

      filter.accessType = accessType;
    }

    // Search filter
    if (search) {
      const safeSearch = {
        $regex: escapeRegex(search),
        $options: "i",
      };

      filter.$or = [
        { title: safeSearch },
        { description: safeSearch },
        { subject: safeSearch },
      ];
    }

    const [tests, total] = await Promise.all([
      Test.find(filter)
        .select("-questions.correctAnswer -questions.explanation")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Test.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: tests.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      tests,
    });
  } catch (error) {
    console.error("Get Tests Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to fetch tests.",
    });
  }
};

// ======================================================
// GET ONE PUBLISHED TEST
// ======================================================

const getTestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findOne({
      _id: id,
      status: "published",
      isActive: true,
    })
      .populate("examCategory")
      .populate("subjectRef")
      .populate("testSeries")
      .populate("chapter")
      .lean();

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    return res.status(200).json({
      success: true,
      test: sanitizeTest(test),
    });
  } catch (error) {
    console.error("Get Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test.",
    });
  }
};

// ======================================================
// GET ADMIN TESTS
// ======================================================

const getAdminTests = async (req, res) => {
  try {
    const { category, difficulty, accessType, status } = req.query;

    const { page, limit } = getPagination(req.query);
    const search = validateSearch(req.query.search);

    const filter = {};

    // Legacy category filter
    if (category !== undefined) {
      if (typeof category !== "string" || category.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }

      filter.category = category;
    }

    // New exam hierarchy filters
    const hierarchyError = applyHierarchyFilters(req.query, filter);

    if (hierarchyError) {
      return res.status(400).json({
        success: false,
        message: hierarchyError,
      });
    }

    if (difficulty !== undefined) {
      if (
        typeof difficulty !== "string" ||
        !["Beginner", "Intermediate", "Advanced"].includes(difficulty)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid difficulty filter.",
        });
      }

      filter.difficulty = difficulty;
    }

    if (accessType !== undefined) {
      if (
        typeof accessType !== "string" ||
        !["free", "paid"].includes(accessType)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid access type filter.",
        });
      }

      filter.accessType = accessType;
    }

    if (status !== undefined && status !== "all") {
      if (
        typeof status !== "string" ||
        !["draft", "published", "archived"].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid test status filter.",
        });
      }

      filter.status = status;
    }

    if (search) {
      const safeSearch = {
        $regex: escapeRegex(search),
        $options: "i",
      };

      filter.$or = [
        { title: safeSearch },
        { description: safeSearch },
        { subject: safeSearch },
      ];
    }

    const [tests, total] = await Promise.all([
      Test.find(filter)
        .populate("createdBy", "name email")
        .populate("examCategory")
        .populate("subjectRef")
        .populate("testSeries")
        .populate("chapter")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Test.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      tests,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get Admin Tests Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to fetch admin tests.",
    });
  }
};

// ======================================================
// GET ONE ADMIN TEST
// ======================================================

const getAdminTestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findById(id)
      .populate("createdBy", "name email")
      .populate("examCategory")
      .populate("subjectRef")
      .populate("testSeries")
      .populate("chapter");

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    const [attemptsExist, purchasesExist] = await Promise.all([
      TestAttempt.exists({ test: test._id }),

      Payment.exists({
        test: test._id,
        status: "paid",
        refundStatus: { $ne: "processed" },
      }),
    ]);

    return res.status(200).json({
      success: true,
      test,
      editRestrictions: {
        hasAttempts: Boolean(attemptsExist),
        hasPurchases: Boolean(purchasesExist),
        lockedFields: {
          questions: Boolean(attemptsExist),
          duration: Boolean(attemptsExist),
          passingPercentage: Boolean(attemptsExist),
          accessType: Boolean(purchasesExist),
          price: Boolean(purchasesExist),
        },
      },
    });
  } catch (error) {
    console.error("Get Admin Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test details.",
    });
  }
};

// ======================================================
// UPDATE TEST
// ======================================================

const updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "subject",
      "examCategory",
      "subjectRef",
      "testSeries",
      "chapter",
      "difficulty",
      "duration",
      "questions",
      "passingPercentage",
      "accessType",
      "price",
      "status",
      "shuffleQuestions",
      "showExplanations",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    validateOptionalString(updates.title, "Title", 150);
    validateOptionalString(updates.description, "Description", 2000);
    validateOptionalString(updates.category, "Category", 100);
    validateOptionalString(updates.subject, "Subject", 100);

    if (updates.title !== undefined && !updates.title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Test title cannot be empty.",
      });
    }

    if (updates.category !== undefined && !updates.category.trim()) {
      return res.status(400).json({
        success: false,
        message: "Test category cannot be empty.",
      });
    }

    validateOptionalBoolean(updates.shuffleQuestions, "Shuffle questions");
    validateOptionalBoolean(updates.showExplanations, "Show explanations");

    if (
      updates.questions !== undefined &&
      (!Array.isArray(updates.questions) ||
        updates.questions.length === 0 ||
        updates.questions.length > MAX_QUESTIONS_PER_TEST)
    ) {
      return res.status(400).json({
        success: false,
        message: `A test must contain between 1 and ${MAX_QUESTIONS_PER_TEST} questions.`,
      });
    }

    if (
      updates.status !== undefined &&
      !["draft", "published", "archived"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid test status.",
      });
    }

    if (
      updates.accessType !== undefined &&
      !["free", "paid"].includes(updates.accessType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid test access type.",
      });
    }

    if (
      updates.difficulty !== undefined &&
      !["Beginner", "Intermediate", "Advanced"].includes(updates.difficulty)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid test difficulty.",
      });
    }

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    const questionChange =
      updates.questions !== undefined &&
      questionsChanged(test.questions, updates.questions);

    const durationChange =
      updates.duration !== undefined &&
      Number(updates.duration) !== Number(test.duration);

    const passingPercentageChange =
      updates.passingPercentage !== undefined &&
      Number(updates.passingPercentage) !== Number(test.passingPercentage);

    const accessTypeChange =
      updates.accessType !== undefined &&
      updates.accessType !== test.accessType;

    const priceChange =
      updates.price !== undefined &&
      Number(updates.price) !== Number(test.price);

    const [attemptsExist, purchasesExist] = await Promise.all([
      TestAttempt.exists({ test: test._id }),

      Payment.exists({
        test: test._id,
        status: "paid",
        refundStatus: { $ne: "processed" },
      }),
    ]);

    if (
      attemptsExist &&
      (questionChange || durationChange || passingPercentageChange)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Questions, marking rules, duration and passing percentage cannot be changed after students have attempted this test. You can still edit its basic information.",
      });
    }

    if (purchasesExist && (accessTypeChange || priceChange)) {
      return res.status(400).json({
        success: false,
        message:
          "Price and access type cannot be changed while successful purchases exist for this test. Fully processed refunds are excluded.",
      });
    }

    // Validate the selected hierarchy before saving any changes.
    const hierarchy = await resolveTestHierarchy(updates, test);

    const shouldNotify =
      test.status !== "published" && updates.status === "published";

    // Keep legacy category/subject fields synchronized.
    Object.assign(test, updates, hierarchy);

    // Document save runs schema validation and the totalMarks hook.
    await test.save();

    if (shouldNotify) {
      await notifyPublishedTest(test);
    }

    return res.status(200).json({
      success: true,
      message: "Test updated successfully.",
      test,
    });
  } catch (error) {
    console.error("Update Test Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// UPDATE TEST STATUS
// ======================================================

const updateTestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    if (
      typeof status !== "string" ||
      !["draft", "published", "archived"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status must be draft, published or archived.",
      });
    }

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    const shouldNotify = test.status !== "published" && status === "published";

    test.status = status;
    await test.save();

    if (shouldNotify) {
      await notifyPublishedTest(test);
    }

    return res.status(200).json({
      success: true,
      message: `Test ${status} successfully.`,
      test,
    });
  } catch (error) {
    console.error("Update Test Status Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// DELETE TEST
// ======================================================

const deleteTest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    const [attemptsCount, paymentsCount] = await Promise.all([
      TestAttempt.countDocuments({ test: id }),
      Payment.countDocuments({ test: id }),
    ]);

    if (attemptsCount > 0) {
      return res.status(400).json({
        success: false,
        message:
          "This test has student attempts and cannot be deleted. Archive it instead.",
        attemptsCount,
      });
    }

    if (paymentsCount > 0) {
      return res.status(400).json({
        success: false,
        message:
          "This test has payment records and cannot be deleted. Archive it instead.",
        paymentsCount,
      });
    }

    // Recheck immediately before deletion.
    // This narrows, but does not eliminate, concurrent-write races.
    const [latestAttempts, latestPayments] = await Promise.all([
      TestAttempt.exists({ test: id }),
      Payment.exists({ test: id }),
    ]);

    if (latestAttempts || latestPayments) {
      return res.status(409).json({
        success: false,
        message:
          "This test now has related records and cannot be deleted. Archive it instead.",
      });
    }

    await test.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Test deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete test.",
    });
  }
};

// ======================================================
// TEST STATISTICS
// ======================================================

const getTestStatistics = async (req, res) => {
  try {
    const [
      totalTests,
      publishedTests,
      draftTests,
      archivedTests,
      freeTests,
      paidTests,
      totalStudents,
      activeStudents,
    ] = await Promise.all([
      Test.countDocuments(),
      Test.countDocuments({ status: "published" }),
      Test.countDocuments({ status: "draft" }),
      Test.countDocuments({ status: "archived" }),
      Test.countDocuments({ accessType: "free" }),
      Test.countDocuments({ accessType: "paid" }),
      Student.countDocuments({ role: "student" }),
      Student.countDocuments({
        role: "student",
        isActive: true,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalTests,
        publishedTests,
        draftTests,
        archivedTests,
        freeTests,
        paidTests,
        totalStudents,
        activeStudents,
      },
    });
  } catch (error) {
    console.error("Get Test Statistics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test statistics.",
    });
  }
};

// ======================================================
// PUBLIC HOMEPAGE OVERVIEW
// ======================================================

const getPublicOverview = async (req, res) => {
  try {
    const publishedFilter = {
      status: "published",
      isActive: true,
    };

    const [
      totalStudents,
      totalTests,
      questionStatistics,
      categories,
      featuredTests,
    ] = await Promise.all([
      // Total registered students
      Student.countDocuments({
        role: "student",
      }),

      // Total published and active tests
      Test.countDocuments(publishedFilter),

      // Total questions across published tests
      Test.aggregate([
        {
          $match: publishedFilter,
        },
        {
          $project: {
            questionCount: {
              $size: {
                $ifNull: ["$questions", []],
              },
            },
          },
        },
        {
          $group: {
            _id: null,
            totalQuestions: {
              $sum: "$questionCount",
            },
          },
        },
      ]),

      // Categories and number of published tests in each
      Test.aggregate([
        {
          $match: publishedFilter,
        },
        {
          $group: {
            _id: "$category",
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
            _id: 1,
          },
        },
      ]),

      // Latest six published tests
      Test.aggregate([
        {
          $match: publishedFilter,
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
        {
          $limit: 6,
        },
        {
          $project: {
            title: 1,
            category: 1,
            duration: 1,
            difficulty: 1,
            accessType: 1,
            price: 1,
            questions: {
              $size: {
                $ifNull: ["$questions", []],
              },
            },
          },
        },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalStudents,
          totalTests,
          totalQuestions: questionStatistics[0]?.totalQuestions || 0,
        },

        categories,

        featuredTests,
      },
    });
  } catch (error) {
    console.error("Get Public Homepage Overview Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch homepage information.",
    });
  }
};

// ======================================================
// EXPORT CONTROLLERS
// ======================================================

module.exports = {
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
  getPublicOverview,
};
