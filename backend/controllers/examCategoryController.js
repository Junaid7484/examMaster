const mongoose = require("mongoose");
const ExamCategory = require("../models/ExamCategory");
const Subject = require("../models/Subject");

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

// --------------------------------------------------
// GET ALL ACTIVE EXAM CATEGORIES
// Public API
// --------------------------------------------------

const getExamCategories = async (req, res) => {
  try {
    const filter = { isActive: true };

    if (req.query.categoryType) {
      if (!["school", "competitive"].includes(req.query.categoryType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category type.",
        });
      }

      filter.categoryType = req.query.categoryType;
    }

    const categories = await ExamCategory.find(filter)
      .select("-createdBy -__v")
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get Exam Categories Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch exam categories.",
    });
  }
};

// --------------------------------------------------
// GET ALL CATEGORIES FOR ADMIN
// Admin API
// --------------------------------------------------

const getAdminExamCategories = async (req, res) => {
  try {
    const categories = await ExamCategory.find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get Admin Exam Categories Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch exam categories.",
    });
  }
};

// --------------------------------------------------
// CREATE EXAM CATEGORY
// Admin API
// --------------------------------------------------

const createExamCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      categoryType,
      description,
      classLevel,
      sortOrder,
      isActive,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      !["school", "competitive"].includes(categoryType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name and category type are required.",
      });
    }

    const finalSlug = createSlug(
      typeof slug === "string" && slug.trim() ? slug : name,
    );

    if (!finalSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid category slug is required.",
      });
    }

    const category = await ExamCategory.create({
      name: name.trim(),
      slug: finalSlug,
      categoryType,
      description: typeof description === "string" ? description.trim() : "",
      classLevel:
        typeof classLevel === "string" && classLevel.trim()
          ? classLevel.trim()
          : null,
      sortOrder:
        Number.isInteger(Number(sortOrder)) && Number(sortOrder) >= 0
          ? Number(sortOrder)
          : 0,
      isActive: typeof isActive === "boolean" ? isActive : true,
      createdBy: req.student?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Exam category created successfully.",
      category,
    });
  } catch (error) {
    console.error("Create Exam Category Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An exam category with this slug already exists.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create exam category.",
    });
  }
};

// --------------------------------------------------
// UPDATE EXAM CATEGORY
// Admin API
// --------------------------------------------------

const updateExamCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam category ID.",
      });
    }

    const category = await ExamCategory.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Exam category not found.",
      });
    }

    const body = req.body || {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Category name must contain at least 2 characters.",
        });
      }

      category.name = body.name.trim();
    }

    if (body.slug !== undefined || body.name !== undefined) {
      const slugValue =
        typeof body.slug === "string" && body.slug.trim()
          ? body.slug
          : category.name;

      category.slug = createSlug(slugValue);
    }

    if (body.categoryType !== undefined) {
      if (!["school", "competitive"].includes(body.categoryType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category type.",
        });
      }

      category.categoryType = body.categoryType;
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string.",
        });
      }

      category.description = body.description.trim();
    }

    if (body.classLevel !== undefined) {
      category.classLevel =
        typeof body.classLevel === "string" && body.classLevel.trim()
          ? body.classLevel.trim()
          : null;
    }

    if (body.sortOrder !== undefined) {
      const order = Number(body.sortOrder);

      if (!Number.isInteger(order) || order < 0) {
        return res.status(400).json({
          success: false,
          message: "Sort order must be a non-negative integer.",
        });
      }

      category.sortOrder = order;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean.",
        });
      }

      category.isActive = body.isActive;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Exam category updated successfully.",
      category,
    });
  } catch (error) {
    console.error("Update Exam Category Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An exam category with this slug already exists.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update exam category.",
    });
  }
};

// --------------------------------------------------
// DELETE EXAM CATEGORY
// Admin API
// --------------------------------------------------

const deleteExamCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam category ID.",
      });
    }

    const category = await ExamCategory.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Exam category not found.",
      });
    }

    const hasSubjects = await Subject.exists({
      examCategory: category._id,
    });

    if (hasSubjects) {
      return res.status(409).json({
        success: false,
        message:
          "This category contains subjects. Deactivate it instead of deleting it.",
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Exam category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Exam Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete exam category.",
    });
  }
};

module.exports = {
  getExamCategories,
  getAdminExamCategories,
  createExamCategory,
  updateExamCategory,
  deleteExamCategory,
};
