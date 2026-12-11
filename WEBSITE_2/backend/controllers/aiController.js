const Company = require("../models/Company");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");
const {
  generateAccountSummary,
  runSalesAssistant,
  runNaturalLanguageSearch,
  generateCampaignCopy
} = require("../services/aiService");

const getAccountSummary = asyncHandler(async (req, res) => {
  if (req.user.role === ROLES.SALES_REP) {
    const company = await Company.findById(req.params.companyId).select("assignedTo").lean();
    if (!company) throw new ApiError(404, "Company not found.");
    if (String(company.assignedTo || "") !== String(req.user._id)) {
      throw new ApiError(403, "You are not assigned to view this company's summary.");
    }
  }
  const result = await generateAccountSummary(req.params.companyId);
  if (!result) throw new ApiError(404, "Company not found.");
  res.json({ success: true, ...result });
});

const askAssistant = asyncHandler(async (req, res) => {
  const { question } = req.body;
  if (typeof question !== "string" || !question.trim() || question.length > 4000) {
    throw new ApiError(400, "Please enter a question for the AI Sales Assistant.");
  }
  const result = await runSalesAssistant({ question: question.trim(), user: req.user });
  res.json({ success: true, ...result });
});

const naturalLanguageSearch = asyncHandler(async (req, res) => {
  const { query } = req.body;
  if (typeof query !== "string" || !query.trim() || query.length > 4000) {
    throw new ApiError(400, "Please provide a natural language search query.");
  }
  const result = await runNaturalLanguageSearch(query.trim(), req.user);
  res.json({ success: true, ...result });
});

const generateCampaign = asyncHandler(async (req, res) => {
  const result = await generateCampaignCopy(req.body || {});
  res.json({ success: true, ...result });
});

module.exports = {
  getAccountSummary,
  askAssistant,
  naturalLanguageSearch,
  generateCampaign
};
