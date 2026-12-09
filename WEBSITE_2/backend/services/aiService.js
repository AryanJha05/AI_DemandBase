const Company = require("../models/Company");
const Activity = require("../models/Activity");
const Lead = require("../models/Lead");
const Contact = require("../models/Contact");
const config = require("../config/env");
const { SCORING_RULES } = require("../utils/constants");

/**
 * Optional Gemini API call when GEMINI_API_KEY is explicitly configured in environment variables.
 */
async function tryGeminiPrompt(promptText) {
  if (!config.geminiApiKey) return null;
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }]
      })
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Section 12.1: AI-Powered Account Summary grounded in real MongoDB company + activity + lead records.
 */
async function generateAccountSummary(companyId) {
  const [company, activities, contacts, leads] = await Promise.all([
    Company.findById(companyId).lean(),
    Activity.find({ companyId }).sort({ occurredAt: -1 }).lean(),
    Contact.find({ companyId }).lean(),
    Lead.find({ companyId }).lean()
  ]);

  if (!company) return null;

  const counts = {};
  activities.forEach((a) => {
    counts[a.eventType] = (counts[a.eventType] || 0) + 1;
  });

  const parts = [];
  if (counts.pricing_visit) parts.push(`visited the pricing page ${counts.pricing_visit} time(s)`);
  if (counts.brochure_download) parts.push(`downloaded the ERP brochure ${counts.brochure_download} time(s)`);
  if (counts.contact_submission) parts.push(`submitted ${counts.contact_submission} enquiry form(s)`);
  if (counts.product_visit) parts.push(`viewed product details ${counts.product_visit} time(s)`);
  if (counts.repeated_visit) parts.push(`made ${counts.repeated_visit} repeat visit(s)`);

  const activityClause = parts.length
    ? parts.join(", ")
    : "no recorded website engagement events yet";

  const deterministicSummary =
    `${company.companyName} (${company.industry}, ${company.location}) has ${activityClause}. ` +
    `Current buying intent score is ${company.intentScore}/100 (${company.intentClassification}) ` +
    `with ${contacts.length} mapped contact(s) and ${leads.length} lead record(s).`;

  const llmText = await tryGeminiPrompt(
    `Summarize this B2B account's buying intent in 2-3 concise sentences based ONLY on these verified facts:\n${deterministicSummary}`
  );

  return {
    companyId: company._id,
    companyName: company.companyName,
    summary: llmText || deterministicSummary,
    mode: llmText ? "gemini-llm" : "deterministic-grounded",
    metrics: {
      intentScore: company.intentScore,
      intentClassification: company.intentClassification,
      activityCount: activities.length,
      contactCount: contacts.length,
      leadCount: leads.length
    }
  };
}

/**
 * Section 12.2: AI Sales Assistant answering questions like "Which companies should I contact today?"
 */
async function runSalesAssistant({ question, user }) {
  const filter = { isArchived: false };
  if (user.role === "sales_rep") {
    filter.assignedTo = user._id;
  }

  const [companies, leads] = await Promise.all([
    Company.find(filter).sort({ intentScore: -1, updatedAt: -1 }).limit(8).lean(),
    Lead.find(user.role === "sales_rep" ? { assignedTo: user._id } : {})
      .populate("companyId", "companyName intentScore")
      .sort({ updatedAt: -1 })
      .limit(10)
      .lean()
  ]);

  const topAccounts = companies.slice(0, 4);
  const recommendations = topAccounts.map((c) => ({
    companyId: c._id,
    companyName: c.companyName,
    location: c.location,
    intentScore: c.intentScore,
    intentClassification: c.intentClassification,
    reason:
      c.intentScore >= 70
        ? "High buying intent score (>= 70) — prioritize immediate outreach or product demo."
        : c.intentScore >= 40
        ? "Medium intent — share Jewellery ERP ROI case study and schedule discovery call."
        : "Low intent — nurture via targeted campaign."
  }));

  const fallbackReply = topAccounts.length
    ? `Based on live database intent scores, prioritize ${topAccounts
        .map((c) => `${c.companyName} (${c.intentScore}/100, ${c.intentClassification})`)
        .join("; ")}. You also have ${leads.filter((l) => l.status !== "Converted" && l.status !== "Lost").length} active open lead(s).`
    : "No active company accounts are currently assigned or available in the database.";

  const llmReply = await tryGeminiPrompt(
    `User question: "${question}"\nAnswer concisely using ONLY these database accounts and open leads:\nAccounts: ${JSON.stringify(recommendations)}\nOpen leads count: ${leads.length}`
  );

  return {
    question,
    answer: llmReply || fallbackReply,
    mode: llmReply ? "gemini-llm" : "deterministic-grounded",
    recommendations
  };
}

/**
 * Section 12.3: Natural Language Search translating queries like
 * "Show me jewellery companies in Mumbai with high buying intent." into MongoDB query filters.
 */
function parseNaturalLanguageFilters(queryText) {
  const lower = String(queryText || "").toLowerCase();
  const filters = {
    industry: "",
    location: "",
    intentTier: "",
    companySize: ""
  };

  if (lower.includes("jewellery") || lower.includes("jewelry")) {
    filters.industry = "Jewellery";
  } else if (lower.includes("diamond")) {
    filters.industry = "Diamond";
  }

  const cityMatches = ["mumbai", "jaipur", "surat", "hyderabad", "delhi", "ahmedabad", "dubai", "india", "uae"];
  const foundLoc = cityMatches.find((loc) => lower.includes(loc));
  if (foundLoc) {
    filters.location = foundLoc.charAt(0).toUpperCase() + foundLoc.slice(1);
    if (foundLoc === "uae") filters.location = "UAE";
  }

  if (lower.includes("high intent") || lower.includes("high buying intent")) {
    filters.intentTier = "High Intent";
  } else if (lower.includes("medium intent") || lower.includes("medium buying intent")) {
    filters.intentTier = "Medium Intent";
  } else if (lower.includes("low intent") || lower.includes("low buying intent")) {
    filters.intentTier = "Low Intent";
  }

  if (lower.includes("large")) filters.companySize = "Large";
  else if (lower.includes("medium")) filters.companySize = "Medium";
  else if (lower.includes("small")) filters.companySize = "Small";

  return filters;
}

async function runNaturalLanguageSearch(queryText, user = null) {
  const parsed = parseNaturalLanguageFilters(queryText);
  const mongoQuery = { isArchived: false };

  if (user?.role === "sales_rep") {
    mongoQuery.assignedTo = user._id;
  }

  if (parsed.industry) mongoQuery.industry = new RegExp(parsed.industry, "i");
  if (parsed.location) mongoQuery.location = new RegExp(parsed.location, "i");
  if (parsed.intentTier) mongoQuery.intentClassification = parsed.intentTier;
  if (parsed.companySize) mongoQuery.companySize = parsed.companySize;

  const companies = await Company.find(mongoQuery).sort({ intentScore: -1 }).limit(25).lean();
  return {
    query: queryText,
    extractedFilters: parsed,
    results: companies
  };
}

/**
 * Section 12.5: AI Campaign Generator for marketing managers.
 */
async function generateCampaignCopy({ campaignName, targetIndustry, targetLocation, minIntentScore }) {
  const industry = targetIndustry || "Jewellery";
  const location = targetLocation || "India";
  const minScore = Number(minIntentScore) || 60;

  const deterministicCopy = {
    suggestedTitle: campaignName || `${industry} ERP Growth Accelerator — ${location}`,
    description:
      `Targeted ABM outreach for ${industry} businesses in ${location} demonstrating strong buying signals (Intent Score >= ${minScore}). ` +
      `Highlights automated inventory, hallmarking compliance, billing, and multi-branch ERP workflows.`,
    emailSubject: `Streamline ${industry} Inventory & Multi-Branch Operations in ${location}`,
    callToAction: "Book a 20-minute tailored Jewellery ERP walkthrough or download the ROI brochure."
  };

  const llmText = await tryGeminiPrompt(
    `Write a concise 2-sentence B2B ABM campaign description and email subject line for: Industry=${industry}, Location=${location}, MinIntentScore=${minScore}.`
  );

  return {
    ...deterministicCopy,
    description: llmText || deterministicCopy.description,
    mode: llmText ? "gemini-llm" : "deterministic-grounded"
  };
}

module.exports = {
  generateAccountSummary,
  runSalesAssistant,
  runNaturalLanguageSearch,
  generateCampaignCopy,
  SCORING_RULES
};
