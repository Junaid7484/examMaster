const mongoose = require("mongoose");
const crypto = require("crypto");
const Razorpay = require("razorpay");

const Test = require("../models/Test");
const Payment = require("../models/Payment");

// --------------------------------------------------
// RAZORPAY INSTANCE
// --------------------------------------------------

const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay environment variables are missing.");
  }

  return {
    instance: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
    keyId,
    keySecret,
  };
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidId = (id) => mongoose.isValidObjectId(id);

const parsePagination = (page, limit) => {
  if (
    typeof page !== "string" ||
    typeof limit !== "string" ||
    !/^\d+$/.test(page) ||
    !/^\d+$/.test(limit)
  ) {
    return null;
  }

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (
    !Number.isSafeInteger(parsedPage) ||
    parsedPage < 1 ||
    parsedPage > 1000000 ||
    !Number.isSafeInteger(parsedLimit) ||
    parsedLimit < 1
  ) {
    return null;
  }

  return {
    page: parsedPage,
    limit: Math.min(100, parsedLimit),
  };
};

// --------------------------------------------------
// CREATE PAYMENT ORDER
// POST /api/payments/create-order/:testId
// --------------------------------------------------

const createPaymentOrder = async (req, res) => {
  try {
    const { testId } = req.params;

    if (!isValidId(testId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findOne({
      _id: testId,
      status: "published",
      isActive: true,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found or unavailable.",
      });
    }

    if (test.accessType !== "paid") {
      return res.status(400).json({
        success: false,
        message: "This test does not require payment.",
      });
    }

    const price = Number(test.price);

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount.",
      });
    }

    const amountInPaise = Math.round(price * 100);

    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: "Minimum payment amount is ₹1.",
      });
    }

    // A pending refund must be resolved before another purchase.
    const pendingRefund = await Payment.findOne({
      student: req.student._id,
      test: test._id,
      status: "paid",
      refundStatus: "pending",
    }).select("_id");

    if (pendingRefund) {
      return res.status(409).json({
        success: false,
        message:
          "Your previous refund is still being processed. Please wait before purchasing this test again.",
        refundPending: true,
      });
    }

    // A successfully refunded purchase does not block repurchasing.
    // Missing refundStatus supports older payment records.
    const existingPayment = await Payment.findOne({
      student: req.student._id,
      test: test._id,
      status: "paid",
      refundStatus: { $ne: "processed" },
    }).select("_id refundStatus");

    if (existingPayment) {
      return res.status(200).json({
        success: true,
        alreadyPurchased: true,
        message: "You have already purchased this test.",
        testId: test._id,
      });
    }

    const { instance, keyId } = getRazorpayInstance();

    const razorpayOrder = await instance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `EM_${Date.now()}`,
      notes: {
        studentId: req.student._id.toString(),
        testId: test._id.toString(),
        testTitle: test.title,
      },
    });

    const payment = await Payment.create({
      student: req.student._id,
      test: test._id,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: "INR",
      status: "created",
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully.",
      paymentId: payment._id,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId,
      test: {
        _id: test._id,
        title: test.title,
        price,
      },
    });
  } catch (error) {
    console.error("Create Payment Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order.",
    });
  }
};

// --------------------------------------------------
// VERIFY PAYMENT
// POST /api/payments/verify
// --------------------------------------------------

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // Validate Razorpay identifiers and signature.
    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^order_[A-Za-z0-9]+$/.test(razorpay_order_id) ||
      razorpay_order_id.length > 64 ||
      !/^pay_[A-Za-z0-9]+$/.test(razorpay_payment_id) ||
      razorpay_payment_id.length > 64 ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are invalid or missing.",
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      student: req.student._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found.",
      });
    }

    if (payment.status === "paid") {
      if (payment.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: "This order was already paid with another payment.",
        });
      }

      return res.status(200).json({
        success: true,
        alreadyVerified: true,
        message: "Payment has already been verified.",
        testId: payment.test,
      });
    }

    if (payment.status !== "created") {
      return res.status(409).json({
        success: false,
        message: "This payment order cannot be verified.",
      });
    }

    const { instance, keySecret } = getRazorpayInstance();

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    const signatureIsValid =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!signatureIsValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    // Verify payment directly with Razorpay.
    const razorpayPayment = await instance.payments.fetch(razorpay_payment_id);

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.amount !== payment.amount ||
      razorpayPayment.currency !== payment.currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match the original order.",
      });
    }

    if (razorpayPayment.status !== "captured") {
      return res.status(409).json({
        success: false,
        message: "Payment has not been captured yet.",
        paymentStatus: razorpayPayment.status,
      });
    }

    // Prevent the same Razorpay payment ID from being used twice.
    const duplicatePayment = await Payment.findOne({
      razorpayPaymentId: razorpay_payment_id,
      _id: { $ne: payment._id },
    });

    if (duplicatePayment) {
      return res.status(409).json({
        success: false,
        message: "This payment has already been used.",
      });
    }

    // Atomic update prevents concurrent requests from verifying
    // the same order more than once.
    const updatedPayment = await Payment.findOneAndUpdate(
      {
        _id: payment._id,
        status: "created",
      },
      {
        $set: {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: "paid",
          paidAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedPayment) {
      const latestPayment = await Payment.findById(payment._id);

      if (
        latestPayment?.status === "paid" &&
        latestPayment.razorpayPaymentId === razorpay_payment_id
      ) {
        return res.status(200).json({
          success: true,
          alreadyVerified: true,
          message: "Payment has already been verified.",
          testId: latestPayment.test,
        });
      }

      return res.status(409).json({
        success: false,
        message: "Payment could not be updated.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      testId: updatedPayment.test,
      payment: {
        id: updatedPayment._id,
        orderId: updatedPayment.razorpayOrderId,
        paymentId: updatedPayment.razorpayPaymentId,
        amount: updatedPayment.amount,
        currency: updatedPayment.currency,
        status: updatedPayment.status,
        paidAt: updatedPayment.paidAt,
      },
    });
  } catch (error) {
    console.error("Verify Payment Error:", error);

    // Handle a duplicate-key race if a unique index exists
    // on razorpayPaymentId.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This Razorpay payment has already been used.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment.",
    });
  }
};

// --------------------------------------------------
// STUDENT PAYMENT HISTORY
// GET /api/payments/my-payments
// --------------------------------------------------

const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      student: req.student._id,
    })
      .select("-razorpaySignature")
      .populate("test", "title category subject difficulty")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get My Payments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment history.",
    });
  }
};

// --------------------------------------------------
// ADMIN PAYMENT LIST
// GET /api/payments/admin
// --------------------------------------------------

const getAdminPayments = async (req, res) => {
  try {
    const {
      page = "1",
      limit = "10",
      search = "",
      status = "all",
      startDate,
      endDate,
    } = req.query;

    if (
      typeof search !== "string" ||
      search.length > 100 ||
      typeof status !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment search or filter.",
      });
    }

    const pagination = parsePagination(page, limit);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values.",
      });
    }

    const pageNumber = pagination.page;
    const limitNumber = pagination.limit;

    const allowedStatuses = ["all", "paid", "failed", "created"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status filter.",
      });
    }

    const match = {};

    if (status !== "all") {
      match.status = status;
    }

    if (startDate !== undefined || endDate !== undefined) {
      match.createdAt = {};

      if (startDate !== undefined) {
        if (typeof startDate !== "string") {
          return res.status(400).json({
            success: false,
            message: "Invalid start date.",
          });
        }

        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date.",
          });
        }

        match.createdAt.$gte = start;
      }

      if (endDate !== undefined) {
        if (typeof endDate !== "string") {
          return res.status(400).json({
            success: false,
            message: "Invalid end date.",
          });
        }

        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date.",
          });
        }

        end.setUTCHours(23, 59, 59, 999);
        match.createdAt.$lte = end;
      }

      if (
        match.createdAt.$gte &&
        match.createdAt.$lte &&
        match.createdAt.$gte > match.createdAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date.",
        });
      }
    }

    const pipeline = [
      { $match: match },
      {
        $lookup: {
          from: "students",
          localField: "student",
          foreignField: "_id",
          as: "student",
        },
      },
      {
        $unwind: {
          path: "$student",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "tests",
          localField: "test",
          foreignField: "_id",
          as: "test",
        },
      },
      {
        $unwind: {
          path: "$test",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), "i");

      pipeline.push({
        $match: {
          $or: [
            { "student.name": searchRegex },
            { "student.email": searchRegex },
            { "test.title": searchRegex },
            { razorpayPaymentId: searchRegex },
            { razorpayOrderId: searchRegex },
          ],
        },
      });
    }

    pipeline.push({
      $project: {
        student: {
          _id: "$student._id",
          name: "$student.name",
          email: "$student.email",
        },
        test: {
          _id: "$test._id",
          title: "$test.title",
          category: "$test.category",
        },
        razorpayOrderId: 1,
        razorpayPaymentId: 1,
        amount: 1,
        currency: 1,
        status: 1,
        paidAt: 1,
        refundId: 1,
        refundAmount: 1,
        refundStatus: 1,
        refundReason: 1,
        refundedAt: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    });

    pipeline.push({
      $facet: {
        payments: [
          { $sort: { createdAt: -1 } },
          { $skip: (pageNumber - 1) * limitNumber },
          { $limit: limitNumber },
        ],
        totalCount: [{ $count: "count" }],
      },
    });

    const [result] = await Payment.aggregate(pipeline);

    const payments = result?.payments || [];
    const total = result?.totalCount?.[0]?.count || 0;

    return res.status(200).json({
      success: true,
      payments,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
    });
  } catch (error) {
    console.error("Get Admin Payments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin payment history.",
    });
  }
};

// --------------------------------------------------
// ADMIN PAYMENT STATISTICS
// GET /api/payments/admin/statistics
// --------------------------------------------------

const getAdminPaymentStatistics = async (req, res) => {
  try {
    const statistics = await Payment.aggregate([
      {
        $group: {
          _id: null,
          totalTransactions: { $sum: 1 },

          successfulPayments: {
            $sum: {
              $cond: [{ $eq: ["$status", "paid"] }, 1, 0],
            },
          },

          failedPayments: {
            $sum: {
              $cond: [{ $eq: ["$status", "failed"] }, 1, 0],
            },
          },

          pendingPayments: {
            $sum: {
              $cond: [{ $eq: ["$status", "created"] }, 1, 0],
            },
          },

          totalRevenuePaise: {
            $sum: {
              $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0],
            },
          },
        },
      },
    ]);

    const result = statistics[0] || {
      totalTransactions: 0,
      successfulPayments: 0,
      failedPayments: 0,
      pendingPayments: 0,
      totalRevenuePaise: 0,
    };

    return res.status(200).json({
      success: true,
      statistics: {
        totalTransactions: result.totalTransactions,
        successfulPayments: result.successfulPayments,
        failedPayments: result.failedPayments,
        pendingPayments: result.pendingPayments,
        totalRevenue: result.totalRevenuePaise / 100,
        currency: "INR",
      },
    });
  } catch (error) {
    console.error("Get Admin Payment Statistics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment statistics.",
    });
  }
};

// --------------------------------------------------
// ADMIN PAYMENT DETAILS
// GET /api/payments/admin/:paymentId
// --------------------------------------------------

const getAdminPaymentById = async (req, res) => {
  try {
    const { paymentId } = req.params;

    if (!isValidId(paymentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(paymentId)
      .select("-razorpaySignature")
      .populate("student", "name email")
      .populate("test", "title category subject price")
      .lean();

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Get Admin Payment By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment details.",
    });
  }
};

// --------------------------------------------------
// ADMIN REFUND PAYMENT
// POST /api/payments/admin/:paymentId/refund
// --------------------------------------------------

const processAdminRefund = async (req, res) => {
  let claimedPayment = null;

  try {
    const { paymentId } = req.params;

    const reason =
      typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

    if (!mongoose.isValidObjectId(paymentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    if (reason.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Refund reason must be 500 characters or fewer.",
      });
    }

    const existingPayment = await Payment.findById(paymentId).lean();

    if (!existingPayment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (existingPayment.status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Only paid payments can be refunded.",
      });
    }

    if (!existingPayment.razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: "Razorpay payment ID is missing.",
      });
    }

    if (
      !Number.isFinite(existingPayment.amount) ||
      existingPayment.amount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount.",
      });
    }

    const currentRefundStatus = existingPayment.refundStatus || "not_refunded";

    if (["pending", "processed"].includes(currentRefundStatus)) {
      return res.status(409).json({
        success: false,
        message:
          currentRefundStatus === "pending"
            ? "A refund is already being processed."
            : "This payment has already been refunded.",
        refundStatus: currentRefundStatus,
      });
    }

    if (!["not_refunded", "failed"].includes(currentRefundStatus)) {
      return res.status(409).json({
        success: false,
        message: "Unsupported refund status.",
        refundStatus: currentRefundStatus,
      });
    }

    // Atomically claim the refund to prevent duplicate refund requests.
    claimedPayment = await Payment.findOneAndUpdate(
      {
        _id: existingPayment._id,
        status: "paid",
        razorpayPaymentId: existingPayment.razorpayPaymentId,
        $or: [
          {
            refundStatus: {
              $in: ["not_refunded", "failed"],
            },
          },
          {
            refundStatus: {
              $exists: false,
            },
          },
          {
            refundStatus: null,
          },
        ],
      },
      {
        $set: {
          refundStatus: "pending",
          refundAmount: existingPayment.amount,
          refundReason: reason,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!claimedPayment) {
      const latestPayment = await Payment.findById(paymentId)
        .select("status refundStatus")
        .lean();

      return res.status(409).json({
        success: false,
        message:
          "Refund could not be claimed. Refresh and check the latest payment status.",
        refundStatus: latestPayment?.refundStatus || "not_refunded",
      });
    }

    const { instance } = getRazorpayInstance();

    console.log("Submitting Razorpay refund:", {
      paymentRecordId: claimedPayment._id.toString(),
      razorpayPaymentId: claimedPayment.razorpayPaymentId,
      amountInPaise: claimedPayment.amount,
    });

    const razorpayRefund = await instance.payments.refund(
      claimedPayment.razorpayPaymentId,
      {
        amount: claimedPayment.amount,
        speed: "normal",
        notes: {
          reason: reason || "Admin initiated full refund",
          examMasterPaymentId: claimedPayment._id.toString(),
        },
      },
    );

    if (!razorpayRefund?.id) {
      throw new Error("Razorpay did not return a refund ID.");
    }

    const allowedStatuses = ["pending", "processed", "failed"];

    const refundStatus = allowedStatuses.includes(razorpayRefund.status)
      ? razorpayRefund.status
      : "pending";

    const updatedPayment = await Payment.findByIdAndUpdate(
      claimedPayment._id,
      {
        $set: {
          refundId: razorpayRefund.id,
          refundAmount: razorpayRefund.amount ?? claimedPayment.amount,
          refundStatus,
          refundedAt: refundStatus === "processed" ? new Date() : null,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("-razorpaySignature")
      .populate("student", "name email")
      .populate("test", "title");

    return res.status(200).json({
      success: true,
      message:
        refundStatus === "processed"
          ? "Refund processed successfully."
          : refundStatus === "failed"
            ? "Razorpay reported that the refund failed."
            : "Refund request submitted successfully. It is pending.",
      data: updatedPayment,
    });
  } catch (error) {
    console.error("ADMIN REFUND FULL ERROR:", {
      message: error.message,
      statusCode: error.statusCode,
      error: error.error,
      response: error.response,
      description: error.error?.description,
      code: error.error?.code,
      source: error.error?.source,
      step: error.error?.step,
      reason: error.error?.reason,
      metadata: error.error?.metadata,
    });

    // Only definite Razorpay client rejections are marked failed.
    // Uncertain outcomes remain pending to prevent duplicate refunds.
    const statusCode = Number(error.statusCode);

    if (
      claimedPayment &&
      Number.isInteger(statusCode) &&
      statusCode >= 400 &&
      statusCode < 500
    ) {
      await Payment.updateOne(
        {
          _id: claimedPayment._id,
          refundStatus: "pending",
        },
        {
          $set: {
            refundStatus: "failed",
          },
        },
      );
    }

    return res.status(502).json({
      success: false,
      message:
        "Unable to confirm the refund. Check Razorpay Dashboard before retrying.",
    });
  }
};

// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

const refundPayment = processAdminRefund;

module.exports = {
  createPaymentOrder,
  verifyPayment,
  getMyPayments,
  getAdminPayments,
  getAdminPaymentStatistics,
  getAdminPaymentById,
  processAdminRefund,
  refundPayment,
};
