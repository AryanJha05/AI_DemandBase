const mongoose = require("mongoose");
const { ACTIVITY_TYPES } = require("../utils/constants");

const activitySchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
      index: true
    },
    visitorId: {
      type: String,
      trim: true,
      default: "",
      index: true
    },
    eventType: {
      type: String,
      enum: ACTIVITY_TYPES,
      required: [true, "Event type is required"],
      index: true
    },
    visitedPage: {
      type: String,
      required: [true, "Visited page is required"],
      trim: true
    },
    sessionId: {
      type: String,
      required: [true, "Session identifier is required"],
      trim: true,
      index: true
    },
    pointsAwarded: {
      type: Number,
      default: 0,
      min: 0
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    idempotencyKey: {
      type: String,
      trim: true
    },
    occurredAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

activitySchema.index({ companyId: 1, sessionId: 1, eventType: 1, occurredAt: -1 });
activitySchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Activity", activitySchema);
