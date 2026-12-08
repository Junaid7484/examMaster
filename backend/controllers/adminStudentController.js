const mongoose = require("mongoose");
const Student = require("../models/Student");

// Escape special regex characters in search input.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET ALL STUDENTS
const getAllStudents = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );

    const search = (req.query.search || "").trim();
    const status = req.query.status || "all";

    const filter = { role: "student" };

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    } else if (status !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid student status filter.",
      });
    }

    const [students, totalStudents, activeStudents, inactiveStudents] =
      await Promise.all([
        Student.find(filter)
          .select("name email profileImage isActive createdAt")
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        Student.countDocuments(filter),

        Student.countDocuments({
          role: "student",
          isActive: true,
        }),

        Student.countDocuments({
          role: "student",
          isActive: false,
        }),
      ]);

    return res.status(200).json({
      success: true,
      students,
      statistics: {
        total: activeStudents + inactiveStudents,
        active: activeStudents,
        inactive: inactiveStudents,
      },
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalStudents / limit),
        totalStudents,
        limit,
        hasNextPage: page * limit < totalStudents,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get All Students Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch students.",
    });
  }
};

// GET SINGLE STUDENT
const getStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findOne({
      _id: studentId,
      role: "student",
    })
      .select("name email profileImage isActive createdAt updatedAt")
      .lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("Get Student Details Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student details.",
    });
  }
};

// ACTIVATE / DEACTIVATE STUDENT
const updateStudentStatus = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status.",
      });
    }

    const student = await Student.findOneAndUpdate(
      {
        _id: studentId,
        role: "student",
      },
      {
        $set: { isActive },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("name email isActive");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Student account activated successfully."
        : "Student account deactivated successfully.",
      student,
    });
  } catch (error) {
    console.error("Update Student Status Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update student account status.",
    });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  updateStudentStatus,
};
