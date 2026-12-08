const mongoose = require("mongoose");

const webhookEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    eventType: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    processedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate processing of the same Razorpay event.
webhookEventSchema.index(
  { eventId: 1 },
  {
    unique: true,
    name: "webhook_event_id_unique",
  },
);

module.exports = mongoose.model("WebhookEvent", webhookEventSchema);
