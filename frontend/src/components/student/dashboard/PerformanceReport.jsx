import { FileDown } from "lucide-react";
import { jsPDF } from "jspdf";

const PerformanceReport = ({ attempts = [] }) => {
  const downloadReport = () => {
    const completedAttempts = attempts.filter(
      (attempt) =>
        attempt.status === "submitted" || attempt.status === "expired",
    );

    if (completedAttempts.length === 0) {
      alert("No completed tests available for the report.");
      return;
    }

    const doc = new jsPDF();

    const totalTests = completedAttempts.length;

    const averageScore =
      completedAttempts.reduce(
        (sum, attempt) => sum + Number(attempt.percentage || 0),
        0,
      ) / totalTests;

    const passedTests = completedAttempts.filter(
      (attempt) => attempt.isPassed,
    ).length;

    const highestScore = Math.max(
      ...completedAttempts.map((attempt) => Number(attempt.percentage || 0)),
    );

    const totalCorrect = completedAttempts.reduce(
      (sum, attempt) => sum + Number(attempt.correctAnswers || 0),
      0,
    );

    const totalIncorrect = completedAttempts.reduce(
      (sum, attempt) => sum + Number(attempt.incorrectAnswers || 0),
      0,
    );

    doc.setFontSize(22);
    doc.setTextColor(91, 33, 182);
    doc.text("ExamMaster", 20, 22);

    doc.setFontSize(16);
    doc.setTextColor(40, 40, 40);
    doc.text("Student Performance Report", 20, 36);

    doc.setFontSize(10);
    doc.setTextColor(110, 110, 110);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 45);

    doc.setDrawColor(220, 210, 245);
    doc.line(20, 51, 190, 51);

    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);

    const summary = [
      `Tests Completed: ${totalTests}`,
      `Average Score: ${averageScore.toFixed(2)}%`,
      `Tests Passed: ${passedTests}`,
      `Tests Failed: ${totalTests - passedTests}`,
      `Highest Score: ${highestScore.toFixed(2)}%`,
      `Correct Answers: ${totalCorrect}`,
      `Incorrect Answers: ${totalIncorrect}`,
    ];

    let y = 65;

    summary.forEach((line) => {
      doc.text(line, 20, y);
      y += 10;
    });

    y += 8;

    doc.setFontSize(14);
    doc.setTextColor(91, 33, 182);
    doc.text("Test History", 20, y);

    y += 10;

    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);

    completedAttempts.forEach((attempt, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      const testTitle = attempt.test?.title || "Test";

      const score = Number(attempt.percentage || 0).toFixed(2);

      const status = attempt.isPassed ? "Passed" : "Failed";

      const date = attempt.submittedAt
        ? new Date(attempt.submittedAt).toLocaleDateString()
        : attempt.createdAt
          ? new Date(attempt.createdAt).toLocaleDateString()
          : "N/A";

      doc.text(`${index + 1}. ${testTitle}`, 20, y);

      y += 6;

      doc.text(`Score: ${score}% | ${status} | Date: ${date}`, 25, y);

      y += 9;
    });

    doc.save("ExamMaster-Performance-Report.pdf");
  };

  return (
    <button
      type="button"
      onClick={downloadReport}
      className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
    >
      <FileDown size={18} />
      Download Performance Report
    </button>
  );
};

export default PerformanceReport;
