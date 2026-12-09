const mongoose = require("mongoose");
const Activity = require("../models/Activity");
const Company = require("../models/Company");
const Lead = require("../models/Lead");
const { SCORING_RULES, INTENT_CLASSIFICATIONS } = require("../utils/constants");

/**
 * Classifies a normalized 0-100 intent score per Module 5 specification.
 * @param {number} score
 * @returns {string}
 */
function classifyIntent(score) {
  if (score >= 70) return INTENT_CLASSIFICATIONS.HIGH;
  if (score >= 40) return INTENT_CLASSIFICATIONS.MEDIUM;
  return INTENT_CLASSIFICATIONS.LOW;
}

/**
 * Checks whether an activity event is a duplicate either by explicit idempotencyKey
 * or by identical (companyId, sessionId, eventType) within the configured time window.
 */
async function isDuplicateRecentEvent({
  companyId,
  sessionId,
  eventType,
  idempotencyKey = "",
  windowMinutes = 1
}) {
  if (idempotencyKey) {
    const byKey = await Activity.findOne({ idempotencyKey }).select("_id").lean();
    if (byKey) return true;
  }

  if (!companyId || !sessionId || windowMinutes <= 0) return false;
  const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000);
  const existing = await Activity.findOne({
    companyId,
    sessionId,
    eventType,
    occurredAt: { $gte: cutoff }
  })
    .select("_id")
    .lean();
  return Boolean(existing);
}

/**
 * Recalculates a company's buying intent score on the backend using a MongoDB aggregation pipeline.
 * Normalizes total score to a maximum of 100 and updates the Company document.
 */
async function recalculateCompanyIntent(companyId) {
  const objectId = new mongoose.Types.ObjectId(companyId);

  const grouped = await Activity.aggregate([
    { $match: { companyId: objectId } },
    {
      $group: {
        _id: "$eventType",
        count: { $sum: 1 },
        totalPoints: { $sum: "$pointsAwarded" }
      }
    }
  ]);

  const breakdownMap = {};
  Object.entries(SCORING_RULES).forEach(([key, rule]) => {
    breakdownMap[key] = {
      eventType: key,
      label: rule.label,
      unitPoints: rule.points,
      count: 0,
      totalPoints: 0
    };
  });

  let rawScore = 0;
  for (const row of grouped) {
    const rule = SCORING_RULES[row._id];
    if (!rule) continue;
    const pts = row.totalPoints > 0 ? row.totalPoints : row.count * rule.points;
    rawScore += pts;
    breakdownMap[row._id].count = row.count;
    breakdownMap[row._id].totalPoints = pts;
  }

  const intentScore = Math.min(100, rawScore);
  const intentClassification = classifyIntent(intentScore);

  await Company.findByIdAndUpdate(objectId, {
    intentScore,
    intentClassification
  });

  return {
    rawScore,
    intentScore,
    intentClassification,
    breakdown: Object.values(breakdownMap)
  };
}

/**
 * Computes Section 12.4 Advanced Intent Insights (frequency, recency, size, interactions, conversion history)
 * directly from database records.
 */
async function computeAdvancedIntentSignals(company) {
  const [activityCount, latestDoc, leads] = await Promise.all([
    Activity.countDocuments({ companyId: company._id }),
    Activity.findOne({ companyId: company._id }).sort({ occurredAt: -1 }).select("occurredAt").lean(),
    Lead.find({ companyId: company._id }).select("status notes").lean()
  ]);

  const latestActivity = latestDoc?.occurredAt || null;
  const daysSinceLastActivity = latestActivity
    ? Math.max(0, Math.round((Date.now() - new Date(latestActivity).getTime()) / (1000 * 60 * 60 * 24)))
    : null;
  const recencyBonus = daysSinceLastActivity === null ? 0 : daysSinceLastActivity <= 3 ? 15 : daysSinceLastActivity <= 14 ? 8 : 2;
  const sizeWeight = company.companySize === "Large" ? 15 : company.companySize === "Medium" ? 10 : 5;
  const noteInteractions = leads.reduce((sum, l) => sum + (l.notes?.length || 0), 0);
  const convertedCount = leads.filter((l) => l.status === "Converted").length;

  return {
    baseIntentScore: company.intentScore,
    activityFrequency: activityCount,
    daysSinceLastActivity,
    recencyBonus,
    sizeWeight,
    previousInteractions: noteInteractions,
    convertedLeadsHistory: convertedCount,
    compositePriorityIndex: Math.min(
      100,
      Math.round(company.intentScore * 0.7 + recencyBonus + sizeWeight * 0.6 + Math.min(10, noteInteractions * 2))
    )
  };
}

module.exports = {
  classifyIntent,
  isDuplicateRecentEvent,
  recalculateCompanyIntent,
  computeAdvancedIntentSignals
};
