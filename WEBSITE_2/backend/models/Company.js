const mongoose = require("mongoose");
const {
  COMPANY_SIZES,
  COMPANY_STATUSES,
  INTENT_CLASSIFICATIONS
} = require("../utils/constants");

const companySchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [150, "Company name cannot exceed 150 characters"],
      index: true
    },
    website: {
      type: String,
      trim: true,
      default: ""
    },
    industry: {
      type: String,
      required: [true, "Industry is required"],
      trim: true,
      index: true
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      index: true
    },
    employeeCount: {
      type: Number,
      default: 0,
      min: [0, "Employee count cannot be negative"]
    },
    annualRevenue: {
      type: Number,
      default: 0,
      min: [0, "Annual revenue cannot be negative"],
      index: true
    },
    companySize: {
      type: String,
      enum: COMPANY_SIZES,
      default: "Medium",
      index: true
    },
    status: {
      type: String,
      enum: COMPANY_STATUSES,
      default: "Prospect",
      index: true
    },
    intentScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      index: true
    },
    intentClassification: {
      type: String,
      enum: Object.values(INTENT_CLASSIFICATIONS),
      default: INTENT_CLASSIFICATIONS.LOW
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true
    },
    logoPath: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

companySchema.index({ companyName: "text", industry: "text", location: "text" });

module.exports = mongoose.model("Company", companySchema);
