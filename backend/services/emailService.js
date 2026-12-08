const nodemailer = require("nodemailer");

// ======================================================
// SMTP CONFIGURATION
// ======================================================

const getEmailTransporter = () => {
  const SMTP_HOST = process.env.SMTP_HOST?.trim();
  const SMTP_PORT = process.env.SMTP_PORT?.trim();
  const SMTP_USER = process.env.SMTP_USER?.trim();
  const SMTP_PASS = process.env.SMTP_PASS?.trim();

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Email SMTP configuration is incomplete.");
  }

  const port = Number(SMTP_PORT);

  if (![465, 587].includes(port)) {
    throw new Error("SMTP_PORT must be 465 or 587.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

// ======================================================
// EMAIL DESIGN
// ======================================================

const getEmailHeader = () => `
  <div style="background:#6d28d9;padding:28px 20px;text-align:center;">
    <h1 style="color:#ffffff;margin:0;font-size:26px;">
      ExamMaster
    </h1>
    <p style="color:#ede9fe;margin:8px 0 0;">
      Learn. Practice. Achieve.
    </p>
  </div>
`;

const getEmailFooter = () => `
  <div style="background:#f5f3ff;padding:22px;text-align:center;">
    <p style="color:#6b7280;font-size:13px;margin:0;">
      © ${new Date().getFullYear()} ExamMaster. All rights reserved.
    </p>
    <p style="color:#6b7280;font-size:12px;margin:8px 0 0;">
      Thank you for being a part of ExamMaster.
    </p>
  </div>
`;

// Escape untrusted text before inserting it into HTML.
const escapeHtml = (value) => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

// ======================================================
// SEND CONTACT EMAILS
// ======================================================

const sendContactEmails = async ({ name, email, subject, message }) => {
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim();
  const SMTP_USER = process.env.SMTP_USER?.trim();
  const EMAIL_FROM = process.env.EMAIL_FROM?.trim() || SMTP_USER;

  if (!ADMIN_EMAIL) {
    throw new Error("ADMIN_EMAIL is missing.");
  }

  if (!name || !email || !subject || !message) {
    throw new Error("Contact email details are incomplete.");
  }

  const transporter = getEmailTransporter();

  // Sanitize customer-provided content
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);

  const escapedMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

  // ======================================================
  // 1. ADMIN NOTIFICATION EMAIL
  // ======================================================

  const adminHtml = `
    <div style="margin:0;padding:30px 12px;background:#f3f4f6;font-family:Arial,sans-serif;">
      <div style="max-width:620px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;">

        ${getEmailHeader()}

        <div style="padding:30px;">

          <h2 style="color:#111827;margin-top:0;">
            New Contact Message
          </h2>

          <p style="color:#4b5563;">
            You have received a new message through the ExamMaster website.
          </p>

          <div style="background:#f5f3ff;border-left:4px solid #7c3aed;padding:18px;border-radius:6px;margin:22px 0;">

            <p style="margin:0 0 12px;color:#374151;">
              <strong>Customer:</strong> ${safeName}
            </p>

            <p style="margin:0 0 12px;color:#374151;">
              <strong>Email:</strong> ${safeEmail}
            </p>

            <p style="margin:0;color:#374151;">
              <strong>Subject:</strong> ${safeSubject}
            </p>

          </div>

          <h3 style="color:#111827;">Message</h3>

          <div style="background:#f9fafb;border:1px solid #e5e7eb;padding:18px;border-radius:8px;color:#374151;line-height:1.7;overflow-wrap:anywhere;">
            ${escapedMessage}
          </div>

          <div style="text-align:center;margin-top:28px;">
            <a
              href="mailto:${safeEmail}"
              style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:13px 25px;border-radius:7px;font-weight:bold;"
            >
              Reply to Customer
            </a>
          </div>

        </div>

        ${getEmailFooter()}

      </div>
    </div>
  `;

  // ======================================================
  // 2. CUSTOMER CONFIRMATION EMAIL
  // ======================================================

  const customerHtml = `
    <div style="margin:0;padding:30px 12px;background:#f3f4f6;font-family:Arial,sans-serif;">
      <div style="max-width:620px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;">

        ${getEmailHeader()}

        <div style="padding:35px 28px;text-align:center;">

          <div style="font-size:48px;color:#16a34a;">
            ✓
          </div>

          <h2 style="color:#111827;margin:12px 0;">
            Message Received!
          </h2>

          <p style="color:#374151;font-size:16px;">
            Hello ${safeName},
          </p>

          <p style="color:#6b7280;line-height:1.8;">
            Thank you for contacting ExamMaster. We have successfully
            received your message. Our team will review your enquiry
            and get back to you as soon as possible.
          </p>

          <div style="background:#f5f3ff;border-radius:8px;padding:18px;margin:25px 0;text-align:left;">

            <p style="color:#374151;margin:0 0 10px;">
              <strong>Your subject:</strong> ${safeSubject}
            </p>

            <p style="color:#374151;margin:0;">
              <strong>Your message:</strong>
            </p>

            <p style="color:#6b7280;line-height:1.7;margin-bottom:0;overflow-wrap:anywhere;">
              ${escapedMessage}
            </p>

          </div>

          <p style="color:#6b7280;line-height:1.7;">
            We appreciate your patience and look forward to helping you.
          </p>

          <p style="color:#6d28d9;font-weight:bold;margin-top:25px;">
            Team ExamMaster
          </p>

        </div>

        ${getEmailFooter()}

      </div>
    </div>
  `;

  // ======================================================
  // 3. SEND ADMIN EMAIL FIRST
  // ======================================================

  const adminResult = await transporter.sendMail({
    from: EMAIL_FROM,
    to: ADMIN_EMAIL,
    replyTo: email,
    subject: `ExamMaster Contact: ${String(subject).trim()}`,
    text: `New contact message

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}`,
    html: adminHtml,
  });

  console.log("Admin contact email sent successfully.");

  // ======================================================
  // 4. SEND CUSTOMER CONFIRMATION INDEPENDENTLY
  // ======================================================

  let customerEmailSent = false;

  try {
    await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: "We received your message - ExamMaster",
      text: `Hello ${name},

Thank you for contacting ExamMaster.

We have received your message and our team will get back to you soon.

Subject: ${subject}

Your message:
${message}

Team ExamMaster`,
      html: customerHtml,
    });

    customerEmailSent = true;

    console.log("Customer confirmation email sent successfully.");
  } catch (customerError) {
    console.error("Customer confirmation email failed:", customerError.message);
  }

  // ======================================================
  // 5. RETURN DELIVERY STATUS
  // ======================================================

  return {
    adminMessageId: adminResult.messageId,
    customerEmailSent,
  };
};

module.exports = { sendContactEmails };
