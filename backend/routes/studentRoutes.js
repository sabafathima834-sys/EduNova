import express from "express";
import Student from "../models/Student.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const allowedCourses = [
  "CSE",
  "AIML",
  "ECE",
  "EEE",
  "IT",
  "Mechanical",
  "Civil",
];

function validateStudent(data) {
  const { name, email, course, year, status } = data;

  if (
    typeof name !== "string" ||
    name.trim().length < 3 ||
    name.trim().length > 50 ||
    !/^[A-Za-z ]+$/.test(name.trim())
  ) {
    return "Name must contain 3-50 letters and spaces only";
  }

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return "Enter a valid email address";
  }

  if (typeof course !== "string" || !allowedCourses.includes(course)) {
    return "Select a valid department";
  }

  if (!Number.isInteger(year) || year < 1 || year > 4) {
    return "Academic year must be between 1 and 4";
  }

  if (!["Active", "Inactive"].includes(status)) {
    return "Select a valid student status";
  }

  return null;
}

// Protect all student routes
router.use(authMiddleware);

// CREATE
router.post("/", async (req, res) => {
  try {
    const validationError = validateStudent(req.body);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const { name, email, course, year, status } = req.body;

    const existing = await Student.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existing) {
      return res.status(409).json({
        message: "Student email already exists",
      });
    }

    const student = await Student.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      course,
      year,
      status,
    });

    res.status(201).json({
      message: "Student added successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Student email already exists",
      });
    }

    res.status(500).json({
      message: "Unable to add student",
    });
  }
});

// READ
router.get("/", async (req, res) => {
  try {
    const students = await Student.find().sort({
      createdAt: -1,
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch students",
    });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const validationError = validateStudent(req.body);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const { name, email, course, year, status } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        course,
        year,
        status,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Student email already exists",
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: "Invalid student ID",
    });
  }
});

export default router;
