const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const connectDB = require("../config/db");
const Test = require("../models/Test");

const seedTest = async () => {
  try {
    await connectDB();

    const existingTest = await Test.findOne({
      title: "ExamMaster Demo Test",
    });

    if (existingTest) {
      console.log("Demo test already exists.");
      console.log("Test ID:", existingTest._id);
      process.exit(0);
    }

    const test = await Test.create({
      title: "ExamMaster Demo Test",
      description: "A sample test to verify the examination system.",
      category: "General Knowledge",
      subject: "General Knowledge",
      difficulty: "Beginner",
      duration: 10,
      passingPercentage: 40,
      accessType: "free",
      status: "published",
      isActive: true,

      questions: [
        {
          questionText: "What is the capital of India?",
          options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
          correctAnswer: 1,
          explanation: "New Delhi is the capital of India.",
          marks: 2,
          negativeMarks: 0.5,
        },
        {
          questionText: "Which planet is known as the Red Planet?",
          options: ["Earth", "Venus", "Mars", "Jupiter"],
          correctAnswer: 2,
          explanation: "Mars is known as the Red Planet.",
          marks: 2,
          negativeMarks: 0.5,
        },
        {
          questionText: "How many days are there in a leap year?",
          options: ["364", "365", "366", "367"],
          correctAnswer: 2,
          explanation: "A leap year has 366 days.",
          marks: 2,
          negativeMarks: 0.5,
        },
        {
          questionText: "Which is the largest ocean?",
          options: [
            "Atlantic Ocean",
            "Indian Ocean",
            "Arctic Ocean",
            "Pacific Ocean",
          ],
          correctAnswer: 3,
          explanation: "The Pacific Ocean is the largest ocean.",
          marks: 2,
          negativeMarks: 0.5,
        },
        {
          questionText: "Which language is primarily used for React?",
          options: ["Python", "JavaScript", "Java", "C++"],
          correctAnswer: 1,
          explanation:
            "React applications are primarily written in JavaScript.",
          marks: 2,
          negativeMarks: 0.5,
        },
      ],
    });

    console.log("Demo test created successfully!");
    console.log("Test ID:", test._id);
    console.log("Total questions:", test.questions.length);
    console.log("Total marks:", test.totalMarks);

    process.exit(0);
  } catch (error) {
    console.error("Demo test creation failed:", error.message);
    process.exit(1);
  }
};

seedTest();
