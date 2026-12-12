const mongoose = require("mongoose");

const TestSeries = require("../models/TestSeries");
const ExamCategory = require("../models/ExamCategory");
const Subject = require("../models/Subject");
const Test = require("../models/Test");

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const isValidId = (id) => mongoose.isValidObjectId(id);

const createSlug = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const validSeriesTypes = [
  "chapter-wise",
  "topic-wise",
  "full-syllabus",
  "previous-year",
  "mock-test",
  "practice",
  "other",
];

const validStatuses = ["draft", "published", "archived"];

// --------------------------------------------------
// GET TEST SERIES BY SUBJECT
// Public API
// --------------------------------------------------

const getTestSeriesBySubject = async (req, res) => {
  try {
    const { subjectId } = req.params;

    if (!isValidId(subjectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID.",
      });
    }

    const subject = await Subject.findOne({
      _id: subjectId,
      isActive: true,
    }).lean();

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    const series = await TestSeries.find({
      subject: subjectId,
      examCategory: subject.examCategory,
      status: "published",
      isActive: true,
    })
      .select("-createdBy -__v")
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      subject,
      count: series.length,
      series,
    });
  } catch (error) {
    console.error("Get Test Series By Subject Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test series.",
    });
  }
};

// --------------------------------------------------
// GET TEST SERIES FOR ADMIN
// Admin API
// --------------------------------------------------

const getAdminTestSeries = async (req, res) => {
  try {
    const filter = {};

    if (req.query.examCategory) {
      if (!isValidId(req.query.examCategory)) {
        return res.status(400).json({
          success: false,
          message: "Invalid exam category ID.",
        });
      }

      filter.examCategory = req.query.examCategory;
    }

    if (req.query.subject) {
      if (!isValidId(req.query.subject)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subject ID.",
        });
      }

      filter.subject = req.query.subject;
    }

    if (req.query.status) {
      if (!validStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid test series status.",
        });
      }

      filter.status = req.query.status;
    }

    const series = await TestSeries.find(filter)
      .populate("examCategory", "name slug categoryType classLevel")
      .populate("subject", "name slug")
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: series.length,
      series,
    });
  } catch (error) {
    console.error("Get Admin Test Series Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test series.",
    });
  }
};

// --------------------------------------------------
// CREATE TEST SERIES
// Admin API
// --------------------------------------------------

const createTestSeries = async (req, res) => {
  try {
    const {
      name,
      slug,
      examCategory,
      subject,
      seriesType,
      description,
      thumbnail,
      status,
      isActive,
      sortOrder,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      !isValidId(examCategory) ||
      !isValidId(subject)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid series name, exam category, and subject are required.",
      });
    }

    if (seriesType && !validSeriesTypes.includes(seriesType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test series type.",
      });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test series status.",
      });
    }

    const [category, selectedSubject] = await Promise.all([
      ExamCategory.findById(examCategory),
      Subject.findById(subject),
    ]);

    if (!category || !selectedSubject) {
      return res.status(404).json({
        success: false,
        message: "Selected exam category or subject was not found.",
      });
    }

    if (selectedSubject.examCategory.toString() !== category._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "The selected subject does not belong to this category.",
      });
    }

    const finalSlug = createSlug(
      typeof slug === "string" && slug.trim() ? slug : name,
    );

    if (!finalSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid test series slug is required.",
      });
    }

    const order =
      sortOrder === undefined || sortOrder === "" ? 0 : Number(sortOrder);

    if (!Number.isInteger(order) || order < 0) {
      return res.status(400).json({
        success: false,
        message: "Sort order must be a non-negative integer.",
      });
    }

    const newSeries = await TestSeries.create({
      name: name.trim(),
      slug: finalSlug,
      examCategory: category._id,
      subject: selectedSubject._id,
      seriesType: seriesType || "chapter-wise",
      description: typeof description === "string" ? description.trim() : "",
      thumbnail: typeof thumbnail === "string" ? thumbnail.trim() : "",
      status: status || "draft",
      isActive: typeof isActive === "boolean" ? isActive : true,
      sortOrder: order,
      createdBy: req.student?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Test series created successfully.",
      series: newSeries,
    });
  } catch (error) {
    console.error("Create Test Series Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This series slug already exists for the selected subject.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create test series.",
    });
  }
};

// --------------------------------------------------
// UPDATE TEST SERIES
// Admin API
// --------------------------------------------------

const updateTestSeries = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test series ID.",
      });
    }

    const series = await TestSeries.findById(id);

    if (!series) {
      return res.status(404).json({
        success: false,
        message: "Test series not found.",
      });
    }

    if (
      body.seriesType !== undefined &&
      !validSeriesTypes.includes(body.seriesType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid test series type.",
      });
    }

    if (body.status !== undefined && !validStatuses.includes(body.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test series status.",
      });
    }

    let nextSubjectId = series.subject;
    let nextCategoryId = series.examCategory;

    if (body.subject !== undefined) {
      if (!isValidId(body.subject)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subject ID.",
        });
      }

      nextSubjectId = body.subject;
    }

    if (body.examCategory !== undefined) {
      if (!isValidId(body.examCategory)) {
        return res.status(400).json({
          success: false,
          message: "Invalid exam category ID.",
        });
      }

      nextCategoryId = body.examCategory;
    }

    const [category, subject] = await Promise.all([
      ExamCategory.findById(nextCategoryId),
      Subject.findById(nextSubjectId),
    ]);

    if (!category || !subject) {
      return res.status(404).json({
        success: false,
        message: "Selected exam category or subject was not found.",
      });
    }

    if (subject.examCategory.toString() !== category._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "The selected subject does not belong to this category.",
      });
    }

    const parentChanged =
      subject._id.toString() !== series.subject.toString() ||
      category._id.toString() !== series.examCategory.toString();

    if (parentChanged) {
      const hasTests = await Test.exists({ testSeries: series._id });

      if (hasTests) {
        return res.status(409).json({
          success: false,
          message:
            "This series already contains tests. Its subject and category cannot be changed.",
        });
      }
    }

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Series name must contain at least 2 characters.",
        });
      }

      series.name = body.name.trim();
    }

    if (body.slug !== undefined || body.name !== undefined) {
      const slugValue =
        typeof body.slug === "string" && body.slug.trim()
          ? body.slug
          : series.name;

      series.slug = createSlug(slugValue);
    }

    series.subject = subject._id;
    series.examCategory = category._id;

    if (body.seriesType !== undefined) {
      series.seriesType = body.seriesType;
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string.",
        });
      }

      series.description = body.description.trim();
    }

    if (body.thumbnail !== undefined) {
      if (typeof body.thumbnail !== "string") {
        return res.status(400).json({
          success: false,
          message: "Thumbnail must be a string.",
        });
      }

      series.thumbnail = body.thumbnail.trim();
    }

    if (body.status !== undefined) {
      series.status = body.status;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean.",
        });
      }

      series.isActive = body.isActive;
    }

    if (body.sortOrder !== undefined) {
      const order = Number(body.sortOrder);

      if (!Number.isInteger(order) || order < 0) {
        return res.status(400).json({
          success: false,
          message: "Sort order must be a non-negative integer.",
        });
      }

      series.sortOrder = order;
    }

    await series.save();

    return res.status(200).json({
      success: true,
      message: "Test series updated successfully.",
      series,
    });
  } catch (error) {
    console.error("Update Test Series Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This series slug already exists for the selected subject.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update test series.",
    });
  }
};

// --------------------------------------------------
// DELETE TEST SERIES
// Admin API
// --------------------------------------------------

const deleteTestSeries = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test series ID.",
      });
    }

    const series = await TestSeries.findById(id);

    if (!series) {
      return res.status(404).json({
        success: false,
        message: "Test series not found.",
      });
    }

    const hasTests = await Test.exists({
      testSeries: series._id,
    });

    if (hasTests) {
      return res.status(409).json({
        success: false,
        message:
          "This series contains tests. Archive or deactivate it instead of deleting it.",
      });
    }

    await series.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Test series deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Test Series Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete test series.",
    });
  }
};

// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

module.exports = {
  getTestSeriesBySubject,
  getAdminTestSeries,
  createTestSeries,
  updateTestSeries,
  deleteTestSeries,
};
