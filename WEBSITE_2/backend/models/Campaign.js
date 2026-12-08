const mongoose = require("mongoose");
const { CAMPAIGN_STATUSES, COMPANY_SIZES } = require("../utils/constants");

const campaignSchema = new mongoose.Schema(
  {
    campaignName: {
      type: String,
      required: [true, "Campaign name is required"],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Campaign description is required"],
      trim: true
    },
    targetIndustry: {
      type: String,
      trim: true,
      default: ""
    },
    targetLocation: {
      type: String,
      trim: true,
      default: ""
    },
    minIntentScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    targetSizes: {
      type: [String],
      enum: COMPANY_SIZES,
      default: []
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"]
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"]
    },
    status: {
      type: String,
      enum: CAMPAIGN_STATUSES,
      default: "Draft",
      index: true
    },
    targetAccountGoal: {
      type: Number,
      default: 2,
      min: 1
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Campaign", campaignSchema);
