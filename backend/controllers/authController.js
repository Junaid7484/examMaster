const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// --------------------------------------------------
// AUTHENTICATION HELPERS
// --------------------------------------------------

const validateJwtConfiguration = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters.",
    );
  }

  return secret;
};

const generateToken = (student) => {
  const secret = validateJwtConfiguration();

  return jwt.sign(
    {
      id: student._id,
      role: student.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      algorithm: "HS256",
    },
  );
};

const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
};

const isValidNewPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72
  );
};

// --------------------------------------------------
// STUDENT REGISTRATION
// --------------------------------------------------

const registerStudent = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid registration details.",
      });
    }

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 60 characters.",
      });
    }

    if (!isValidNewPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters and no more than 72 UTF-8 bytes.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Check JWT configuration before creating the account.
    validateJwtConfiguration();

    const existingStudent = await Student.findOne({
      email: normalizedEmail,
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const student = await Student.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
    });

    const token = generateToken(student);

    return res.status(201).json({
      success: true,
      message: "Registration successful!",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// --------------------------------------------------
// STUDENT LOGIN
// --------------------------------------------------

const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const student = await Student.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!student.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is currently inactive.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, student.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(student);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

// --------------------------------------------------
// GET CURRENT USER
// --------------------------------------------------

const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      student: {
        id: req.student._id,
        name: req.student.name,
        email: req.student.email,
        role: req.student.role,
        profileImage: req.student.profileImage,
        createdAt: req.student.createdAt,
      },
    });
  } catch (error) {
    console.error("Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student profile.",
    });
  }
};

// --------------------------------------------------
// UPDATE STUDENT PROFILE
// --------------------------------------------------

const updateMyProfile = async (req, res) => {
  try {
    const { name } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name.",
      });
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 60 characters.",
      });
    }

    req.student.name = trimmedName;

    await req.student.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      student: {
        id: req.student._id,
        name: req.student.name,
        email: req.student.email,
        role: req.student.role,
        profileImage: req.student.profileImage,
        createdAt: req.student.createdAt,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update your profile.",
    });
  }
};

// --------------------------------------------------
// CHANGE STUDENT PASSWORD
// --------------------------------------------------

const changeStudentPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmNewPassword !== "string" ||
      !currentPassword ||
      !newPassword ||
      !confirmNewPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all password fields.",
      });
    }

    if (!isValidNewPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "New password must contain at least 8 characters and no more than 72 UTF-8 bytes.",
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    const student = await Student.findById(req.student._id).select("+password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student account not found.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      student.password,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    student.password = await bcrypt.hash(newPassword, 12);

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to change password. Please try again.",
    });
  }
};

// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

module.exports = {
  registerStudent,
  loginStudent,
  getMe,
  updateMyProfile,
  changeStudentPassword,
};
