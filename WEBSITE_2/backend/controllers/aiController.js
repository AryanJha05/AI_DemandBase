const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const {
  generateAccountSummary,
  runSalesAssistant,
  runNaturalLanguageSearch,
  generateCampaignCopy
} = require("../services/aiService");

const getAccountSummary = asyncHandler(async (req, res) => {
  const result = await generateAccountSummary(req.params.companyId);
  if (!result) throw new ApiError(404, "Company not found.");
  res.json({ success: true, ...result });
});

const askAssistant = asyncHandler(async (req, res) => {
  const { question } = req.body;
  if (!question || !question.trim()) {
    throw new ApiError(400, "Please enter a question for the AI Sales Assistant.");
  }
  const result = await runSalesAssistant({ question: question.trim(), user: req.user });
  res.json({ success: true, ...result });
});

const naturalLanguageSearch = asyncHandler(async (req, res) => {
  const { query } = req.body;
  if (!query || !query.trim()) {
    throw new ApiError(400, "Please provide a natural language search query.");
  }
  const result = await runNaturalLanguageSearch(query.trim());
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
