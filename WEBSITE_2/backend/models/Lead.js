const mongoose = require("mongoose");
const { LEAD_STAGES } = require("../utils/constants");

const leadNoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const leadSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Lead title is required"],
      trim: true
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "Company reference is required"],
      index: true
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contact",
      default: null
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    status: {
      type: String,
      enum: LEAD_STAGES,
      default: "New",
      index: true
    },
    estimatedValue: {
      type: Number,
      default: 0,
      min: 0
    },
    followUpDate: {
      type: Date,
      default: null
    },
    source: {
      type: String,
      trim: true,
      default: "Manual"
    },
    notes: [leadNoteSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);
