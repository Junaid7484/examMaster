const { sendContactEmails } = require("../services/emailService");

const submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all contact form fields.",
      });
    }

    // Clean input
    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    // Validate lengths
    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanSubject.length > 150 ||
      cleanMessage.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Send admin notification and customer confirmation
    const emailResult = await sendContactEmails({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    });

    // Respond according to actual email sending result
    return res.status(200).json({
      success: true,
      message: emailResult.customerEmailSent
        ? "Your message has been sent successfully. A confirmation email has been sent to your inbox."
        : "Your message has been received successfully. However, we could not send the confirmation email.",
      customerEmailSent: emailResult.customerEmailSent,
    });
  } catch (error) {
    console.error("Contact form email error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send your message right now. Please try again later.",
    });
  }
};

module.exports = { submitContactForm };
