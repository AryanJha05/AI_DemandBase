const Company = require("../models/Company");
const Contact = require("../models/Contact");
const Lead = require("../models/Lead");
const Campaign = require("../models/Campaign");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES, LEAD_STAGES } = require("../utils/constants");
const { getCampaignAnalytics } = require("../services/campaignService");

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Module 7: Analytics Dashboard powered by MongoDB aggregation pipelines.
 * Role-scoped so sales reps see their assigned accounts/leads while managers/admins see full visibility.
 */
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const isRep = req.user.role === ROLES.SALES_REP;
  const companyMatch = { isArchived: false };
  const leadMatch = {};

  if (isRep) {
    companyMatch.assignedTo = req.user._id;
    leadMatch.assignedTo = req.user._id;
  }

  const assignedCompanyIds = isRep
    ? (await Company.find(companyMatch).select("_id").lean()).map((c) => c._id)
    : null;

  const contactFilter = isRep ? { companyId: { $in: assignedCompanyIds } } : {};

  const [
    totalCompanies,
    totalContacts,
    totalLeads,
    highIntentAccounts,
    activeCampaigns,
    convertedLeads,
    pipelineAgg,
    leadsByStatusAgg,
    companiesByIndustryAgg,
    monthlyLeadsAgg,
    highIntentCompanies,
    repPerformanceAgg,
    activeCampaignDocs
  ] = await Promise.all([
    Company.countDocuments(companyMatch),
    Contact.countDocuments(contactFilter),
    Lead.countDocuments(leadMatch),
    Company.countDocuments({ ...companyMatch, intentScore: { $gte: 70 } }),
    Campaign.countDocuments({ isArchived: false, status: "Active" }),
    Lead.countDocuments({ ...leadMatch, status: "Converted" }),
    Lead.aggregate([
      { $match: { ...leadMatch, status: { $nin: ["Converted", "Lost"] } } },
      { $group: { _id: null, totalValue: { $sum: "$estimatedValue" } } }
    ]),
    Lead.aggregate([
      { $match: leadMatch },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]),
    Company.aggregate([
      { $match: companyMatch },
      { $group: { _id: "$industry", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Lead.aggregate([
      { $match: leadMatch },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]),
    Company.find({ ...companyMatch, intentScore: { $gte: 40 } })
      .sort({ intentScore: -1 })
      .limit(8)
      .select("companyName industry location intentScore intentClassification")
      .lean(),
    Lead.aggregate([
      { $match: { ...leadMatch, assignedTo: { $ne: null } } },
      {
        $group: {
          _id: "$assignedTo",
          totalLeads: { $sum: 1 },
          convertedLeads: {
            $sum: { $cond: [{ $eq: ["$status", "Converted"] }, 1, 0] }
          },
          pipelineValue: { $sum: "$estimatedValue" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "rep"
        }
      },
      { $unwind: "$rep" },
      {
        $project: {
          _id: 1,
          repName: "$rep.name",
          totalLeads: 1,
          convertedLeads: 1,
          pipelineValue: 1
        }
      },
      { $sort: { totalLeads: -1 } }
    ]),
    Campaign.find({ isArchived: false }).sort({ createdAt: -1 }).limit(6).lean()
  ]);

  const conversionRate =
    totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;
  const revenuePipeline = pipelineAgg[0]?.totalValue || 0;

  // Normalize Leads by Status across all 7 documented stages
  const statusMap = new Map(leadsByStatusAgg.map((item) => [item._id, item.count]));
  const leadsByStatus = LEAD_STAGES.map((stage) => ({
    stage,
    count: statusMap.get(stage) || 0
  }));

  const companiesByIndustry = companiesByIndustryAgg.map((item) => ({
    industry: item._id || "Unspecified",
    count: item.count
  }));

  const monthlyLeadGeneration = monthlyLeadsAgg.map((item) => ({
    month: `${MONTH_NAMES[(item._id.month - 1) % 12]} ${item._id.year}`,
    leads: item.count
  }));

  const campaignPerformance = await Promise.all(
    activeCampaignDocs.map(async (camp) => {
      const { analytics } = await getCampaignAnalytics(camp._id);
      return {
        campaignName: camp.campaignName,
        targetedCompanies: analytics.totalTargetedCompanies,
        enquiries: analytics.numberOfEnquiries,
        convertedLeads: analytics.numberOfConvertedLeads,
        conversionRate: analytics.campaignConversionRate
      };
    })
  );

  res.json({
    success: true,
    metrics: {
      totalCompanies,
      totalContacts,
      totalLeads,
      highIntentAccounts,
      activeCampaigns,
      convertedLeads,
      conversionRate,
      revenuePipeline
    },
    charts: {
      leadsByStatus,
      companiesByIndustry,
      monthlyLeadGeneration,
      campaignPerformance,
      highIntentCompanies,
      salesRepPerformance: repPerformanceAgg
    }
  });
});

module.exports = { getDashboardAnalytics };
