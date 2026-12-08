const Company = require("../models/Company");
const Contact = require("../models/Contact");
const Lead = require("../models/Lead");
const Activity = require("../models/Activity");
const CampaignAccount = require("../models/CampaignAccount");
const { createAndEmitNotifications } = require("./notificationService");
const { ROLES } = require("../utils/constants");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Finds non-archived companies matching campaign audience criteria.
 */
async function findMatchingCompanies({
  targetIndustry,
  targetLocation,
  minIntentScore = 0,
  targetSizes = []
}) {
  const query = {
    isArchived: false,
    intentScore: { $gte: Number(minIntentScore) || 0 }
  };

  if (targetIndustry && targetIndustry.trim() && targetIndustry.toLowerCase() !== "all") {
    query.industry = new RegExp(escapeRegex(targetIndustry.trim()), "i");
  }
  if (targetLocation && targetLocation.trim() && targetLocation.toLowerCase() !== "all") {
    query.location = new RegExp(escapeRegex(targetLocation.trim()), "i");
  }
  if (Array.isArray(targetSizes) && targetSizes.length > 0) {
    query.companySize = { $in: targetSizes };
  }

  return Company.find(query).sort({ intentScore: -1 }).lean();
}

/**
 * Synchronizes CampaignAccounts for a given campaign and triggers target notification when goal is met.
 */
async function syncCampaignAccounts({ campaign, explicitCompanyIds = null, io = null }) {
  let companyIds = [];

  if (Array.isArray(explicitCompanyIds) && explicitCompanyIds.length > 0) {
    companyIds = explicitCompanyIds.map(String);
  } else {
    const matched = await findMatchingCompanies({
      targetIndustry: campaign.targetIndustry,
      targetLocation: campaign.targetLocation,
      minIntentScore: campaign.minIntentScore,
      targetSizes: campaign.targetSizes
    });
    companyIds = matched.map((c) => String(c._id));
  }

  await CampaignAccount.deleteMany({ campaignId: campaign._id });
  if (companyIds.length > 0) {
    await CampaignAccount.insertMany(
      companyIds.map((companyId) => ({
        campaignId: campaign._id,
        companyId
      })),
      { ordered: false }
    );
  }

  if (companyIds.length >= (campaign.targetAccountGoal || 1) && campaign.status === "Active") {
    await createAndEmitNotifications({
      io,
      userIds: [campaign.createdBy],
      roles: [ROLES.ADMIN, ROLES.MARKETING_MANAGER],
      type: "campaign_target",
      title: "Campaign Target Reached",
      message: `Campaign "${campaign.campaignName}" matched ${companyIds.length} target accounts (goal: ${campaign.targetAccountGoal}).`
    });
  }

  return companyIds;
}

/**
 * Computes Module 6 Campaign Analytics from MongoDB records.
 */
async function getCampaignAnalytics(campaignId) {
  const accountLinks = await CampaignAccount.find({ campaignId })
    .populate("companyId")
    .lean();

  const companies = accountLinks.map((a) => a.companyId).filter(Boolean);
  const companyIds = companies.map((c) => c._id);

  if (companyIds.length === 0) {
    return {
      targetedCompanies: [],
      analytics: {
        totalTargetedCompanies: 0,
        totalContactsTargeted: 0,
        numberOfEnquiries: 0,
        numberOfConvertedLeads: 0,
        campaignConversionRate: 0
      }
    };
  }

  const [totalContactsTargeted, numberOfEnquiries, leads] = await Promise.all([
    Contact.countDocuments({ companyId: { $in: companyIds } }),
    Activity.countDocuments({
      companyId: { $in: companyIds },
      eventType: "contact_submission"
    }),
    Lead.find({ companyId: { $in: companyIds } }).lean()
  ]);

  const numberOfConvertedLeads = leads.filter((l) => l.status === "Converted").length;
  const denominator = leads.length > 0 ? leads.length : companyIds.length;
  const campaignConversionRate = denominator > 0
    ? Number(((numberOfConvertedLeads / denominator) * 100).toFixed(1))
    : 0;

  return {
    targetedCompanies: companies,
    analytics: {
      totalTargetedCompanies: companies.length,
      totalContactsTargeted,
      numberOfEnquiries,
      numberOfConvertedLeads,
      campaignConversionRate
    }
  };
}

module.exports = {
  findMatchingCompanies,
  syncCampaignAccounts,
  getCampaignAnalytics
};
