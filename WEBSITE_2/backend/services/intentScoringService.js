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
 * Checks whether an identical activity event was recently recorded for the same company & session.
 * Prevents accidental duplicate event processing (Module 5 requirement).
 */
async function isDuplicateRecentEvent({ companyId, sessionId, eventType, windowMinutes = 5 }) {
  if (!companyId || !sessionId || windowMinutes <= 0) return false;
  const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000);
  const existing = await Activity.findOne({
    companyId,
    sessionId,
    eventType,
    occurredAt: { $gte: cutoff }
  }).lean();
  return Boolean(existing);
}

/**
 * Recalculates a company's buying intent score on the backend from its MongoDB Activity records.
 * Normalizes total score to a maximum of 100 and updates the Company document.
 */
async function recalculateCompanyIntent(companyId) {
  const activities = await Activity.find({ companyId }).lean();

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
  for (const act of activities) {
    const rule = SCORING_RULES[act.eventType];
    if (!rule) continue;
    const pts = typeof act.pointsAwarded === "number" && act.pointsAwarded > 0
      ? act.pointsAwarded
      : rule.points;
    rawScore += pts;
    breakdownMap[act.eventType].count += 1;
    breakdownMap[act.eventType].totalPoints += pts;
  }

  const intentScore = Math.min(100, rawScore);
  const intentClassification = classifyIntent(intentScore);

  await Company.findByIdAndUpdate(companyId, {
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
  const [activities, leads] = await Promise.all([
    Activity.find({ companyId: company._id }).sort({ occurredAt: -1 }).lean(),
    Lead.find({ companyId: company._id }).lean()
  ]);

  const frequency = activities.length;
  const latestActivity = activities[0]?.occurredAt || null;
  const daysSinceLastActivity = latestActivity
    ? Math.max(0, Math.round((Date.now() - new Date(latestActivity).getTime()) / (1000 * 60 * 60 * 24)))
    : null;
  const recencyBonus = daysSinceLastActivity === null ? 0 : daysSinceLastActivity <= 3 ? 15 : daysSinceLastActivity <= 14 ? 8 : 2;
  const sizeWeight = company.companySize === "Large" ? 15 : company.companySize === "Medium" ? 10 : 5;
  const noteInteractions = leads.reduce((sum, l) => sum + (l.notes?.length || 0), 0);
  const convertedCount = leads.filter((l) => l.status === "Converted").length;

  return {
    baseIntentScore: company.intentScore,
    activityFrequency: frequency,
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
