const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },

    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
      index: true,
    },

    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
    },

    razorpayPaymentId: {
      type: String,
      default: null,
    },

    razorpaySignature: {
      type: String,
      default: null,
    },

    // Amount is stored in paise.
    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
      index: true,
    },

    // Refund details (amounts are stored in paise).
    refundId: {
      type: String,
      default: null,
    },

    refundAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    refundStatus: {
      type: String,
      enum: ["not_refunded", "pending", "processed", "failed"],
      default: "not_refunded",
      index: true,
    },

    refundReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    refundedAt: {
      type: Date,
      default: null,
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Student payment history and purchase lookup.
paymentSchema.index({
  student: 1,
  test: 1,
  status: 1,
});

// Refund management queries.
paymentSchema.index({
  refundStatus: 1,
  createdAt: -1,
});

// Prevent one Razorpay payment ID from being assigned
// to multiple payment records.
//
// Null, missing, and empty-string values are excluded.
paymentSchema.index(
  {
    razorpayPaymentId: 1,
  },
  {
    unique: true,
    name: "payment_razorpay_payment_id_unique",
    partialFilterExpression: {
      razorpayPaymentId: {
        $type: "string",
        $gt: "",
      },
    },
  },
);

module.exports = mongoose.model("Payment", paymentSchema);
