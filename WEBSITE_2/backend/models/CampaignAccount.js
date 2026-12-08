const mongoose = require("mongoose");

const campaignAccountSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
      index: true
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true
    },
    matchedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

campaignAccountSchema.index({ campaignId: 1, companyId: 1 }, { unique: true });

module.exports = mongoose.model("CampaignAccount", campaignAccountSchema);
