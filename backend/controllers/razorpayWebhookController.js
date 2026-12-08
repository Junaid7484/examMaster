const crypto = require("crypto");

const Payment = require("../models/Payment");
const WebhookEvent = require("../models/WebhookEvent");

const handleRazorpayWebhook = async (req, res) => {
  let claimedEventId = null;

  try {
    // ------------------------------------------
    // 1. WEBHOOK CONFIGURATION
    // ------------------------------------------

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is missing.");

      return res.status(500).json({
        success: false,
        message: "Webhook configuration error.",
      });
    }

    // ------------------------------------------
    // 2. VALIDATE REQUEST
    // ------------------------------------------

    const signature = req.headers["x-razorpay-signature"];
    const rawEventId = req.headers["x-razorpay-event-id"];

    if (
      typeof signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(signature) ||
      typeof rawEventId !== "string" ||
      !rawEventId.trim() ||
      rawEventId.trim().length > 255 ||
      !Buffer.isBuffer(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request.",
      });
    }

    const eventId = rawEventId.trim();

    // ------------------------------------------
    // 3. VERIFY RAZORPAY SIGNATURE
    // ------------------------------------------

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature.",
      });
    }

    // ------------------------------------------
    // 4. PARSE EVENT
    // ------------------------------------------

    let event;

    try {
      event = JSON.parse(req.body.toString("utf8"));
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook JSON payload.",
      });
    }

    const supportedEvents = ["refund.processed", "refund.failed"];

    if (!supportedEvents.includes(event?.event)) {
      return res.status(200).json({
        success: true,
        message: "Event ignored.",
      });
    }

    const refund = event.payload?.refund?.entity;

    if (
      !refund ||
      typeof refund.id !== "string" ||
      !refund.id.trim() ||
      typeof refund.payment_id !== "string" ||
      !refund.payment_id.trim() ||
      !Number.isSafeInteger(refund.amount) ||
      refund.amount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid refund event payload.",
      });
    }

    // ------------------------------------------
    // 5. CLAIM EVENT ID
    // ------------------------------------------

    try {
      await WebhookEvent.create({
        eventId,
        eventType: event.event,
      });

      claimedEventId = eventId;
    } catch (error) {
      if (error.code === 11000) {
        return res.status(200).json({
          success: true,
          message: "Duplicate webhook event ignored.",
        });
      }

      throw error;
    }

    // ------------------------------------------
    // 6. FIND PAYMENT
    // ------------------------------------------

    const payment = await Payment.findOne({
      razorpayPaymentId: refund.payment_id,
      status: "paid",
    });

    if (!payment) {
      // Do not acknowledge an event when its payment
      // record cannot be found. Return 500 so Razorpay
      // can retry after the underlying issue is resolved.
      throw new Error(
        `Payment not found for Razorpay payment ID: ${refund.payment_id}`,
      );
    }

    // ------------------------------------------
    // 7. CHECK REFUND ID
    // ------------------------------------------

    if (payment.refundId && payment.refundId !== refund.id) {
      return res.status(200).json({
        success: true,
        message: "Older refund event ignored.",
      });
    }

    const refundStatus =
      event.event === "refund.processed" ? "processed" : "failed";

    // ------------------------------------------
    // 8. PREVENT STATUS REGRESSION
    // ------------------------------------------

    const updatedPayment = await Payment.findOneAndUpdate(
      {
        _id: payment._id,
        status: "paid",
        razorpayPaymentId: refund.payment_id,

        $or: [{ refundId: null }, { refundId: refund.id }],

        refundStatus: {
          $ne: "processed",
        },
      },
      {
        $set: {
          refundId: refund.id,
          refundAmount: refund.amount,
          refundStatus,
          refundedAt: refundStatus === "processed" ? new Date() : null,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    // ------------------------------------------
    // 9. VERIFY DATABASE UPDATE
    // ------------------------------------------

    if (!updatedPayment) {
      const latestPayment = await Payment.findById(payment._id).lean();

      if (
        latestPayment &&
        latestPayment.refundId === refund.id &&
        latestPayment.refundStatus === "processed"
      ) {
        return res.status(200).json({
          success: true,
          message: "Refund is already processed.",
        });
      }

      if (latestPayment?.refundId && latestPayment.refundId !== refund.id) {
        return res.status(200).json({
          success: true,
          message: "Older refund event ignored.",
        });
      }

      if (
        latestPayment &&
        latestPayment.refundId === refund.id &&
        latestPayment.refundStatus === refundStatus
      ) {
        return res.status(200).json({
          success: true,
          message: "Refund status already synchronized.",
        });
      }

      throw new Error("Refund status could not be synchronized.");
    }

    // ------------------------------------------
    // 10. SUCCESS
    // ------------------------------------------

    console.log("Razorpay refund webhook processed:", {
      eventId,
      eventType: event.event,
      paymentId: updatedPayment._id.toString(),
      refundId: refund.id,
      refundStatus,
    });

    return res.status(200).json({
      success: true,
      message: `Refund status updated to ${refundStatus}.`,
    });
  } catch (error) {
    console.error("Razorpay webhook error:", {
      message: error.message,
      eventId: claimedEventId,
    });

    // ------------------------------------------
    // 11. RELEASE EVENT CLAIM ON FAILURE
    // ------------------------------------------

    // Allow Razorpay to retry if processing failed.
    if (claimedEventId) {
      try {
        await WebhookEvent.deleteOne({
          eventId: claimedEventId,
        });
      } catch (deleteError) {
        console.error(
          "Unable to release webhook event claim:",
          deleteError.message,
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to process webhook.",
    });
  }
};

module.exports = {
  handleRazorpayWebhook,
};
