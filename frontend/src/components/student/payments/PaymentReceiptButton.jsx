import { jsPDF } from "jspdf";
import { Download } from "lucide-react";

const PaymentReceiptButton = ({ payment }) => {
  const downloadReceipt = () => {
    try {
      if (!payment || payment.status !== "paid") return;

      const doc = new jsPDF();

      const pageWidth = doc.internal.pageSize.getWidth();

      const test =
        payment.test && typeof payment.test === "object" ? payment.test : null;

      const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      };

      const amountInRupees = Number(payment.amount || 0) / 100;

      const amount = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: payment.currency || "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amountInRupees);

      const transactionDate = formatDate(payment.paidAt || payment.createdAt);

      const testName = test?.title || "ExamMaster Test";

      const receiptId = String(payment._id || "N/A");
      const paymentId = payment.razorpayPaymentId || "Not available";
      const orderId = payment.razorpayOrderId || "Not available";

      const purple = [109, 40, 217];
      const dark = [31, 41, 55];
      const gray = [107, 114, 128];
      const lightGray = [243, 244, 246];
      const green = [22, 163, 74];

      // White page background
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, pageWidth, 297, "F");

      // Top purple header
      doc.setFillColor(...purple);
      doc.rect(0, 0, pageWidth, 57, "F");

      // Brand
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(25);
      doc.text("ExamMaster", 18, 23);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(235, 225, 255);
      doc.text("LEARN  •  PRACTICE  •  SUCCEED", 18, 32);

      // Invoice heading
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.setTextColor(255, 255, 255);
      doc.text("PAYMENT RECEIPT", pageWidth - 18, 22, {
        align: "right",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(235, 225, 255);
      doc.text("OFFICIAL TRANSACTION RECORD", pageWidth - 18, 31, {
        align: "right",
      });

      // Invoice information
      doc.setTextColor(...gray);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("RECEIPT NUMBER", 18, 72);
      doc.text("PAYMENT DATE", pageWidth - 18, 72, {
        align: "right",
      });

      doc.setTextColor(...dark);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(receiptId.slice(-16), 18, 79);
      doc.text(transactionDate, pageWidth - 18, 79, {
        align: "right",
      });

      // Status badge
      doc.setFillColor(220, 252, 231);
      doc.roundedRect(18, 91, 174, 13, 3, 3, "F");

      doc.setTextColor(...green);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("✓  PAYMENT SUCCESSFUL", 25, 99.5);

      // Amount card
      doc.setFillColor(248, 245, 255);
      doc.roundedRect(18, 113, 174, 43, 4, 4, "F");

      doc.setTextColor(...gray);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("TOTAL AMOUNT PAID", 27, 126);

      doc.setTextColor(...purple);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(25);
      doc.text(amount, 27, 144);

      // Purchased item section
      doc.setTextColor(...dark);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Purchase Details", 18, 174);

      doc.setDrawColor(229, 231, 235);
      doc.line(18, 180, 192, 180);

      // Table header
      doc.setFillColor(...lightGray);
      doc.roundedRect(18, 187, 174, 12, 2, 2, "F");

      doc.setTextColor(...gray);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text("DESCRIPTION", 24, 195);
      doc.text("AMOUNT", 186, 195, {
        align: "right",
      });

      // Item name
      doc.setTextColor(...dark);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);

      const itemLines = doc.splitTextToSize(testName, 110);
      doc.text(itemLines, 24, 210);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(amount, 186, 210, {
        align: "right",
      });

      // Item divider
      const itemBottom = 210 + Math.max(0, itemLines.length - 1) * 5 + 7;

      doc.setDrawColor(229, 231, 235);
      doc.line(18, itemBottom, 192, itemBottom);

      // Total row
      const totalY = itemBottom + 12;

      doc.setTextColor(...dark);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Total Paid", 24, totalY);

      doc.setTextColor(...purple);
      doc.setFontSize(13);
      doc.text(amount, 186, totalY, {
        align: "right",
      });

      // Transaction information
      const detailsY = totalY + 22;

      doc.setTextColor(...dark);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Transaction Information", 18, detailsY);

      doc.setDrawColor(229, 231, 235);
      doc.line(18, detailsY + 6, 192, detailsY + 6);

      const details = [
        ["Payment ID", paymentId],
        ["Order ID", orderId],
        ["Payment Method", "Razorpay"],
        ["Payment Status", "Successful"],
        ["Currency", payment.currency || "INR"],
      ];

      let y = detailsY + 16;

      details.forEach(([label, value]) => {
        doc.setTextColor(...gray);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(label, 20, y);

        doc.setTextColor(...dark);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);

        const lines = doc.splitTextToSize(String(value), 105);
        doc.text(lines, 105, y);

        y += Math.max(9, lines.length * 4.5);
      });

      // Footer
      doc.setDrawColor(229, 231, 235);
      doc.line(18, 270, 192, 270);

      doc.setTextColor(...purple);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Thank you for choosing ExamMaster!", pageWidth / 2, 279, {
        align: "center",
      });

      doc.setTextColor(...gray);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(
        "This is a computer-generated receipt and does not require a signature.",
        pageWidth / 2,
        286,
        { align: "center" },
      );

      // Generate PDF
      const pdfBlob = doc.output("blob");

      if (!pdfBlob || pdfBlob.size === 0) {
        throw new Error("PDF generation failed.");
      }

      const safeName = testName.replace(/[^a-z0-9]/gi, "-").toLowerCase();

      const fileName = `ExamMaster-Receipt-${safeName}.pdf`;

      // Download
      const pdfUrl = window.URL.createObjectURL(pdfBlob);

      const downloadLink = document.createElement("a");
      downloadLink.href = pdfUrl;
      downloadLink.download = fileName;

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      window.setTimeout(() => {
        window.URL.revokeObjectURL(pdfUrl);
      }, 1000);
    } catch (error) {
      console.error("Payment receipt download error:", error);
      alert("Unable to generate the PDF receipt. Please try again.");
    }
  };

  if (payment?.status !== "paid") return null;

  return (
    <button
      type="button"
      onClick={downloadReceipt}
      className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700 transition hover:bg-violet-100"
    >
      <Download size={15} />
      Download Receipt
    </button>
  );
};

export default PaymentReceiptButton;
