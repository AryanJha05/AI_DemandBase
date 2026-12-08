const Campaign = require("../models/Campaign");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const {
  findMatchingCompanies,
  syncCampaignAccounts,
  getCampaignAnalytics
} = require("../services/campaignService");

const getCampaigns = asyncHandler(async (req, res) => {
  const { status = "", includeArchived = "false" } = req.query;
  const query = {};
  if (includeArchived !== "true") query.isArchived = false;
  if (status && status !== "All") query.status = status;

  const campaigns = await Campaign.find(query)
    .populate("createdBy", "name email role")
    .sort({ createdAt: -1 })
    .lean();

  const enriched = await Promise.all(
    campaigns.map(async (c) => {
      const { analytics } = await getCampaignAnalytics(c._id);
      return { ...c, analytics };
    })
  );

  res.json({
    success: true,
    count: enriched.length,
    campaigns: enriched
  });
});

const previewAudience = asyncHandler(async (req, res) => {
  const { targetIndustry, targetLocation, minIntentScore, targetSizes } = req.body;
  const companies = await findMatchingCompanies({
    targetIndustry,
    targetLocation,
    minIntentScore,
    targetSizes
  });

  res.json({
    success: true,
    count: companies.length,
    companies
  });
});

const createCampaign = asyncHandler(async (req, res) => {
  const { selectedCompanyIds, ...campaignData } = req.body;

  const campaign = await Campaign.create({
    ...campaignData,
    createdBy: req.user._id
  });

  await syncCampaignAccounts({
    campaign,
    explicitCompanyIds: selectedCompanyIds,
    io: req.app.get("io")
  });

  const { analytics } = await getCampaignAnalytics(campaign._id);

  res.status(201).json({
    success: true,
    message: "Campaign created successfully.",
    campaign: { ...campaign.toObject(), analytics }
  });
});

const getCampaignById = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id)
    .populate("createdBy", "name email role")
    .lean();

  if (!campaign) throw new ApiError(404, "Campaign not found.");

  const { targetedCompanies, analytics } = await getCampaignAnalytics(campaign._id);

  res.json({
    success: true,
    campaign,
    targetedCompanies,
    analytics
  });
});

const updateCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new ApiError(404, "Campaign not found.");

  const { selectedCompanyIds, ...updates } = req.body;
  Object.assign(campaign, updates);
  await campaign.save();

  if (
    selectedCompanyIds !== undefined ||
    updates.targetIndustry !== undefined ||
    updates.targetLocation !== undefined ||
    updates.minIntentScore !== undefined ||
    updates.targetSizes !== undefined ||
    updates.status !== undefined
  ) {
    await syncCampaignAccounts({
      campaign,
      explicitCompanyIds: selectedCompanyIds,
      io: req.app.get("io")
    });
  }

  const { analytics } = await getCampaignAnalytics(campaign._id);

  res.json({
    success: true,
    message: "Campaign updated successfully.",
    campaign: { ...campaign.toObject(), analytics }
  });
});

const deleteCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new ApiError(404, "Campaign not found.");

  if (req.query.archive === "true") {
    campaign.isArchived = true;
    await campaign.save();
    return res.json({
      success: true,
      message: "Campaign archived successfully.",
      campaign
    });
  }

  await Campaign.findByIdAndDelete(campaign._id);
  return res.json({
    success: true,
    message: "Campaign deleted successfully."
  });
});

module.exports = {
  getCampaigns,
  previewAudience,
  createCampaign,
  getCampaignById,
  updateCampaign,
  deleteCampaign
};
