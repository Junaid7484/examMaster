const mongoose = require("mongoose");

const Chapter = require("../models/Chapter");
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

// --------------------------------------------------
// GET CHAPTERS BY SUBJECT
// Public API
// --------------------------------------------------

const getChaptersBySubject = async (req, res) => {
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

    const chapters = await Chapter.find({
      subject: subjectId,
      examCategory: subject.examCategory,
      isActive: true,
    })
      .select("-createdBy -__v")
      .sort({ sortOrder: 1, chapterNumber: 1, name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      subject,
      count: chapters.length,
      chapters,
    });
  } catch (error) {
    console.error("Get Chapters By Subject Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chapters.",
    });
  }
};

// --------------------------------------------------
// GET ALL CHAPTERS FOR ADMIN
// Admin API
// --------------------------------------------------

const getAdminChapters = async (req, res) => {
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

    const chapters = await Chapter.find(filter)
      .populate("examCategory", "name slug categoryType classLevel")
      .populate("subject", "name slug")
      .sort({ sortOrder: 1, chapterNumber: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: chapters.length,
      chapters,
    });
  } catch (error) {
    console.error("Get Admin Chapters Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chapters.",
    });
  }
};

// --------------------------------------------------
// CREATE CHAPTER
// Admin API
// --------------------------------------------------

const createChapter = async (req, res) => {
  try {
    const {
      name,
      slug,
      examCategory,
      subject,
      chapterNumber,
      description,
      sortOrder,
      isActive,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      !isValidId(examCategory) ||
      !isValidId(subject)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid chapter name, exam category, and subject are required.",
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
        message: "A valid chapter slug is required.",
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

    let finalChapterNumber = null;

    if (
      chapterNumber !== undefined &&
      chapterNumber !== null &&
      chapterNumber !== ""
    ) {
      finalChapterNumber = Number(chapterNumber);

      if (!Number.isInteger(finalChapterNumber) || finalChapterNumber < 1) {
        return res.status(400).json({
          success: false,
          message: "Chapter number must be a positive integer.",
        });
      }
    }

    const chapter = await Chapter.create({
      name: name.trim(),
      slug: finalSlug,
      examCategory: category._id,
      subject: selectedSubject._id,
      chapterNumber: finalChapterNumber,
      description: typeof description === "string" ? description.trim() : "",
      sortOrder: order,
      isActive: typeof isActive === "boolean" ? isActive : true,
      createdBy: req.student?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Chapter created successfully.",
      chapter,
    });
  } catch (error) {
    console.error("Create Chapter Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A chapter with this slug already exists in the subject.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create chapter.",
    });
  }
};

// --------------------------------------------------
// UPDATE CHAPTER
// Admin API
// --------------------------------------------------

const updateChapter = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chapter ID.",
      });
    }

    const chapter = await Chapter.findById(id);

    if (!chapter) {
      return res.status(404).json({
        success: false,
        message: "Chapter not found.",
      });
    }

    let nextSubjectId = chapter.subject;
    let nextCategoryId = chapter.examCategory;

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
      subject._id.toString() !== chapter.subject.toString() ||
      category._id.toString() !== chapter.examCategory.toString();

    if (parentChanged) {
      const hasTests = await Test.exists({ chapter: chapter._id });

      if (hasTests) {
        return res.status(409).json({
          success: false,
          message:
            "This chapter already contains tests. Its subject and category cannot be changed.",
        });
      }
    }

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Chapter name must contain at least 2 characters.",
        });
      }

      chapter.name = body.name.trim();
    }

    if (body.slug !== undefined || body.name !== undefined) {
      const slugValue =
        typeof body.slug === "string" && body.slug.trim()
          ? body.slug
          : chapter.name;

      chapter.slug = createSlug(slugValue);
    }

    chapter.subject = subject._id;
    chapter.examCategory = category._id;

    if (body.chapterNumber !== undefined) {
      if (body.chapterNumber === null || body.chapterNumber === "") {
        chapter.chapterNumber = null;
      } else {
        const number = Number(body.chapterNumber);

        if (!Number.isInteger(number) || number < 1) {
          return res.status(400).json({
            success: false,
            message: "Chapter number must be a positive integer.",
          });
        }

        chapter.chapterNumber = number;
      }
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string.",
        });
      }

      chapter.description = body.description.trim();
    }

    if (body.sortOrder !== undefined) {
      const order = Number(body.sortOrder);

      if (!Number.isInteger(order) || order < 0) {
        return res.status(400).json({
          success: false,
          message: "Sort order must be a non-negative integer.",
        });
      }

      chapter.sortOrder = order;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean.",
        });
      }

      chapter.isActive = body.isActive;
    }

    await chapter.save();

    return res.status(200).json({
      success: true,
      message: "Chapter updated successfully.",
      chapter,
    });
  } catch (error) {
    console.error("Update Chapter Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A chapter with this slug already exists in the subject.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update chapter.",
    });
  }
};

// --------------------------------------------------
// DELETE CHAPTER
// Admin API
// --------------------------------------------------

const deleteChapter = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chapter ID.",
      });
    }

    const chapter = await Chapter.findById(id);

    if (!chapter) {
      return res.status(404).json({
        success: false,
        message: "Chapter not found.",
      });
    }

    const hasTests = await Test.exists({
      chapter: chapter._id,
    });

    if (hasTests) {
      return res.status(409).json({
        success: false,
        message:
          "This chapter contains tests. Deactivate it instead of deleting it.",
      });
    }

    await chapter.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Chapter deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Chapter Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete chapter.",
    });
  }
};

// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

module.exports = {
  getChaptersBySubject,
  getAdminChapters,
  createChapter,
  updateChapter,
  deleteChapter,
};
