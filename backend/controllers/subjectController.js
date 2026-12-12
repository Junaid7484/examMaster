const mongoose = require("mongoose");

const Subject = require("../models/Subject");
const ExamCategory = require("../models/ExamCategory");
const TestSeries = require("../models/TestSeries");
const Chapter = require("../models/Chapter");
const Test = require("../models/Test");

// ======================================================
// HELPERS
// ======================================================

const isValidId = (id) => mongoose.isValidObjectId(id);

const createSlug = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// ======================================================
// GET SUBJECTS BY CATEGORY
// PUBLIC API
// GET /api/subjects/category/:categoryId
// ======================================================

const getSubjectsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!isValidId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam category ID.",
      });
    }

    const category = await ExamCategory.findOne({
      _id: categoryId,
      isActive: true,
    }).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Exam category not found or inactive.",
      });
    }

    const subjects = await Subject.find({
      examCategory: categoryId,
      isActive: true,
    })
      .select("-createdBy -__v")
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      category,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    console.error("Get Subjects By Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subjects.",
    });
  }
};

// ======================================================
// GET ALL SUBJECTS FOR ADMIN
// GET /api/subjects/admin
// ======================================================

const getAdminSubjects = async (req, res) => {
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

    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === "true";
    }

    const subjects = await Subject.find(filter)
      .populate("examCategory", "name slug categoryType classLevel")
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    console.error("Get Admin Subjects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subjects.",
    });
  }
};

// ======================================================
// CREATE SUBJECT
// POST /api/subjects
// ADMIN ONLY
// ======================================================

const createSubject = async (req, res) => {
  try {
    const {
      name,
      slug,
      examCategory,
      description,
      image,
      sortOrder,
      isActive,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      !isValidId(examCategory)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid subject name and exam category are required.",
      });
    }

    const category = await ExamCategory.findById(examCategory);

    if (!category || !category.isActive) {
      return res.status(404).json({
        success: false,
        message: "Selected exam category does not exist or is inactive.",
      });
    }

    const finalSlug = createSlug(
      typeof slug === "string" && slug.trim() ? slug : name,
    );

    if (!finalSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid subject slug is required.",
      });
    }

    const subject = await Subject.create({
      name: name.trim(),
      slug: finalSlug,
      examCategory: category._id,
      description: typeof description === "string" ? description.trim() : "",
      image: typeof image === "string" ? image.trim() : "",
      sortOrder:
        Number.isInteger(Number(sortOrder)) && Number(sortOrder) >= 0
          ? Number(sortOrder)
          : 0,
      isActive: typeof isActive === "boolean" ? isActive : true,
      createdBy: req.student?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Subject created successfully.",
      subject,
    });
  } catch (error) {
    console.error("Create Subject Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This subject slug already exists in the selected category.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create subject.",
    });
  }
};

// ======================================================
// UPDATE SUBJECT
// PATCH /api/subjects/:id
// ADMIN ONLY
// ======================================================

const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID.",
      });
    }

    const subject = await Subject.findById(id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Subject name must contain at least 2 characters.",
        });
      }

      subject.name = body.name.trim();
    }

    if (body.examCategory !== undefined) {
      if (!isValidId(body.examCategory)) {
        return res.status(400).json({
          success: false,
          message: "Invalid exam category ID.",
        });
      }

      const category = await ExamCategory.findById(body.examCategory);

      if (!category || !category.isActive) {
        return res.status(404).json({
          success: false,
          message: "Selected exam category does not exist or is inactive.",
        });
      }

      subject.examCategory = category._id;
    }

    if (body.slug !== undefined || body.name !== undefined) {
      const slugValue =
        typeof body.slug === "string" && body.slug.trim()
          ? body.slug
          : subject.name;

      subject.slug = createSlug(slugValue);
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string.",
        });
      }

      subject.description = body.description.trim();
    }

    if (body.image !== undefined) {
      if (typeof body.image !== "string") {
        return res.status(400).json({
          success: false,
          message: "Image must be a string.",
        });
      }

      subject.image = body.image.trim();
    }

    if (body.sortOrder !== undefined) {
      const order = Number(body.sortOrder);

      if (!Number.isInteger(order) || order < 0) {
        return res.status(400).json({
          success: false,
          message: "Sort order must be a non-negative integer.",
        });
      }

      subject.sortOrder = order;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean.",
        });
      }

      subject.isActive = body.isActive;
    }

    await subject.save();

    return res.status(200).json({
      success: true,
      message: "Subject updated successfully.",
      subject,
    });
  } catch (error) {
    console.error("Update Subject Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This subject slug already exists in the selected category.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update subject.",
    });
  }
};

// ======================================================
// DELETE SUBJECT
// DELETE /api/subjects/:id
// ADMIN ONLY
// ======================================================

const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID.",
      });
    }

    const subject = await Subject.findById(id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    const [hasSeries, hasChapters, hasTests] = await Promise.all([
      TestSeries.exists({ subject: subject._id }),
      Chapter.exists({ subject: subject._id }),
      Test.exists({ subjectRef: subject._id }),
    ]);

    if (hasSeries || hasChapters || hasTests) {
      return res.status(409).json({
        success: false,
        message:
          "This subject contains test series, chapters, or tests. Deactivate it instead of deleting it.",
      });
    }

    await subject.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Subject deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Subject Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete subject.",
    });
  }
};

// ======================================================
// EXPORTS
// ======================================================

module.exports = {
  getSubjectsByCategory,
  getAdminSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
};
