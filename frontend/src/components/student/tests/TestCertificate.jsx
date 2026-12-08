import { jsPDF } from "jspdf";
import { Award, Download } from "lucide-react";
import { useState } from "react";

const TestCertificate = ({ result, test }) => {
  const [downloading, setDownloading] = useState(false);

  if (!result || result.isPassed !== true) return null;

  const studentName = result.student?.name || result.studentName || "Student";

  const testTitle = test?.title || result.test?.title || "Examination";

  const percentage = Math.max(0, Math.min(100, Number(result.percentage) || 0));

  const attemptId = String(result.attemptId || result._id || "");

  const certificateId = attemptId
    ? `EM-${attemptId.slice(-10).toUpperCase()}`
    : "EM-CERTIFICATE";

  const downloadCertificate = () => {
    try {
      setDownloading(true);

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const width = 297;
      const height = 210;
      const center = width / 2;

      // Background
      pdf.setFillColor(250, 248, 255);
      pdf.rect(0, 0, width, height, "F");

      // Decorative outer border
      pdf.setDrawColor(109, 40, 217);
      pdf.setLineWidth(2);
      pdf.rect(7, 7, width - 14, height - 14);

      // Inner purple border
      pdf.setDrawColor(196, 181, 253);
      pdf.setLineWidth(0.7);
      pdf.rect(12, 12, width - 24, height - 24);

      // Gold accent border
      pdf.setDrawColor(202, 138, 4);
      pdf.setLineWidth(0.5);
      pdf.rect(16, 16, width - 32, height - 32);

      // Top decorative emblem
      pdf.setFillColor(109, 40, 217);
      pdf.circle(center, 29, 7, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("EM", center, 33.5, { align: "center" });

      // Brand
      pdf.setTextColor(109, 40, 217);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(17);
      pdf.text("ExamMaster", center, 45, { align: "center" });

      pdf.setTextColor(140, 100, 30);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text("LEARN  •  PRACTICE  •  ACHIEVE", center, 52, {
        align: "center",
      });

      // Certificate heading
      pdf.setTextColor(40, 30, 60);
      pdf.setFont("times", "bold");
      pdf.setFontSize(27);
      pdf.text("CERTIFICATE OF ACHIEVEMENT", center, 70, {
        align: "center",
      });

      // Gold divider
      pdf.setDrawColor(202, 138, 4);
      pdf.setLineWidth(0.8);
      pdf.line(90, 77, 207, 77);

      // Description
      pdf.setTextColor(90, 90, 90);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(12);
      pdf.text("This certificate is proudly presented to", center, 89, {
        align: "center",
      });

      // Student name
      pdf.setTextColor(109, 40, 217);
      pdf.setFont("times", "bolditalic");

      let nameSize = 30;
      pdf.setFontSize(nameSize);

      while (pdf.getTextWidth(studentName) > 235 && nameSize > 16) {
        nameSize -= 1;
        pdf.setFontSize(nameSize);
      }

      pdf.text(studentName, center, 108, {
        align: "center",
        maxWidth: 235,
      });

      // Achievement text
      pdf.setTextColor(70, 70, 70);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(12);
      pdf.text("for successfully completing and passing", center, 122, {
        align: "center",
      });

      // Test title
      pdf.setTextColor(45, 35, 65);
      pdf.setFont("helvetica", "bold");

      let titleSize = 18;
      pdf.setFontSize(titleSize);

      while (pdf.getTextWidth(testTitle) > 235 && titleSize > 11) {
        titleSize -= 1;
        pdf.setFontSize(titleSize);
      }

      pdf.text(testTitle, center, 135, {
        align: "center",
        maxWidth: 235,
      });

      // Achievement score
      pdf.setTextColor(109, 40, 217);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.text(`Achievement Score: ${percentage.toFixed(2)}%`, center, 149, {
        align: "center",
      });

      // Submission date
      const submittedDate = result.submittedAt || result.createdAt;

      const date = submittedDate ? new Date(submittedDate) : null;

      const formattedDate =
        date && !Number.isNaN(date.getTime())
          ? date.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })
          : "Date unavailable";

      pdf.setTextColor(80, 80, 80);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.text(`Date of Achievement: ${formattedDate}`, center, 160, {
        align: "center",
      });

      // Signature section
      pdf.setDrawColor(140, 120, 160);
      pdf.setLineWidth(0.4);
      pdf.line(37, 178, 95, 178);

      pdf.setTextColor(70, 60, 80);
      pdf.setFont("times", "italic");
      pdf.setFontSize(12);
      pdf.text("ExamMaster", 66, 174, { align: "center" });

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text("Authorized Platform", 66, 184, {
        align: "center",
      });

      // Certificate ID
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Certificate ID: ${certificateId}`, 260, 180, {
        align: "right",
      });

      pdf.text("Generated electronically by ExamMaster", center, 195, {
        align: "center",
      });

      // Safe filename
      const safeName =
        studentName
          .trim()
          .replace(/[^a-z0-9]+/gi, "_")
          .replace(/^_+|_+$/g, "")
          .toLowerCase() || "student";

      pdf.save(`ExamMaster_Certificate_${safeName}.pdf`);
    } catch (error) {
      console.error("Certificate generation error:", error);
      alert("Unable to generate certificate. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-xl rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-6 shadow-sm">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <Award size={30} />
        </div>

        <h3 className="mt-4 text-lg font-extrabold text-gray-900">
          Congratulations on your achievement!
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
          You successfully passed this examination. Download your personalized
          certificate of achievement.
        </p>

        <button
          type="button"
          onClick={downloadCertificate}
          disabled={downloading}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Download size={18} />
          {downloading ? "Generating Certificate..." : "Download Certificate"}
        </button>
      </div>
    </div>
  );
};

export default TestCertificate;
