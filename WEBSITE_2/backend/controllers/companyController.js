const User = require("../models/User");
const Company = require("../models/Company");
const Contact = require("../models/Contact");
const Lead = require("../models/Lead");
const Activity = require("../models/Activity");
const CampaignAccount = require("../models/CampaignAccount");
const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");
const {
  recalculateCompanyIntent,
  computeAdvancedIntentSignals
} = require("../services/intentScoringService");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const getCompanies = asyncHandler(async (req, res) => {
  const {
    search = "",
    industry = "",
    location = "",
    companySize = "",
    status = "",
    includeArchived = "false",
    sortBy = "intentScore",
    sortOrder = "desc",
    page = 1,
    limit = 10
  } = req.query;

  const query = {};
  if (includeArchived !== "true") {
    query.isArchived = false;
  }

  // Sales representatives only see companies assigned to them (unless querying for unassigned/demo)
  if (req.user.role === ROLES.SALES_REP) {
    query.assignedTo = req.user._id;
  }

  if (search.trim()) {
    query.companyName = new RegExp(escapeRegex(search.trim()), "i");
  }
  if (industry.trim() && industry !== "All") {
    query.industry = new RegExp(`^${escapeRegex(industry.trim())}$`, "i");
  }
  if (location.trim() && location !== "All") {
    query.location = new RegExp(escapeRegex(location.trim()), "i");
  }
  if (companySize.trim() && companySize !== "All") {
    query.companySize = companySize.trim();
  }
  if (status.trim() && status !== "All") {
    query.status = status.trim();
  }

  const allowedSortFields = new Set(["intentScore", "annualRevenue", "createdAt", "companyName"]);
  const sortField = allowedSortFields.has(sortBy) ? sortBy : "intentScore";
  const order = sortOrder === "asc" ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [companies, total] = await Promise.all([
    Company.find(query)
      .populate("assignedTo", "name email role")
      .sort({ [sortField]: order, _id: 1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Company.countDocuments(query)
  ]);

  res.json({
    success: true,
    companies,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1
    }
  });
});

const createCompany = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  delete payload.intentScore;
  delete payload.intentClassification;
  if (req.user.role === ROLES.SALES_REP) {
    if (payload.assignedTo && String(payload.assignedTo) !== String(req.user._id)) throw new ApiError(403, "You can only assign companies to yourself.");
    payload.assignedTo = req.user._id;
  }
  if (payload.assignedTo && !await User.exists({ _id: payload.assignedTo, isActive: true })) throw new ApiError(400, "Assignee must be an active user.");
  const company = await Company.create(payload);
  res.status(201).json({
    success: true,
    message: "Company created successfully.",
    company
  });
});

const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id)
    .populate("assignedTo", "name email role")
    .lean();

  if (!company) {
    throw new ApiError(404, "Company not found.");
  }

  if (
    req.user.role === ROLES.SALES_REP &&
    String(company.assignedTo?._id || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You are not assigned to view this company.");
  }

  const [contacts, leads, activities, scoring] = await Promise.all([
    Contact.find({ companyId: company._id }).sort({ createdAt: -1 }).lean(),
    Lead.find({ companyId: company._id })
      .populate("contactId", "firstName lastName designation")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .lean(),
    Activity.find({ companyId: company._id }).sort({ occurredAt: -1 }).limit(50).lean(),
    recalculateCompanyIntent(company._id)
  ]);

  const advancedSignals = await computeAdvancedIntentSignals({ ...company, intentScore: scoring.intentScore });

  res.json({
    success: true,
    company: {
      ...company,
      intentScore: scoring.intentScore,
      intentClassification: scoring.intentClassification
    },
    scoreBreakdown: scoring.breakdown,
    rawScore: scoring.rawScore,
    advancedSignals,
    contacts,
    leads,
    activities
  });
});

const updateCompany = asyncHandler(async (req, res) => {
  const existing = await Company.findById(req.params.id);
  if (!existing) throw new ApiError(404, "Company not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(existing.assignedTo || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only update companies assigned to you.");
  }

  // Prevent tampering with calculated intentScore directly via PUT
  const updates = { ...req.body };
  delete updates.intentScore;
  delete updates.intentClassification;
  if (req.user.role === ROLES.SALES_REP) {
    delete updates.assignedTo;
  }

  if (updates.assignedTo && !await User.exists({ _id: updates.assignedTo, isActive: true })) throw new ApiError(400, "Assignee must be an active user.");
  Object.assign(existing, updates);
  await existing.save();

  res.json({
    success: true,
    message: "Company updated successfully.",
    company: existing
  });
});

const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new ApiError(404, "Company not found.");

  if (req.query.archive === "true") {
    company.isArchived = true;
    company.status = "Inactive";
    await company.save();
    return res.json({
      success: true,
      message: "Company archived successfully.",
      company
    });
  }

  await Promise.all([
    Contact.deleteMany({ companyId: company._id }),
    Lead.deleteMany({ companyId: company._id }),
    Activity.deleteMany({ companyId: company._id }),
    CampaignAccount.deleteMany({ companyId: company._id }),
    Task.updateMany({ companyId: company._id }, { $set: { companyId: null } }),
    Company.findByIdAndDelete(company._id)
  ]);

  return res.json({
    success: true,
    message: "Company and associated records deleted successfully."
  });
});

const uploadCompanyLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please attach a valid image file.");
  }
  const company = await Company.findByIdAndUpdate(
    req.params.id,
    { logoPath: `/uploads/${req.file.filename}` },
    { new: true }
  );
  if (!company) throw new ApiError(404, "Company not found.");

  res.json({
    success: true,
    message: "Company logo uploaded.",
    company
  });
});

module.exports = {
  getCompanies,
  createCompany,
  getCompanyById,
  updateCompany,
  deleteCompany,
  uploadCompanyLogo
};
