const Activity = require("../models/Activity");
const Company = require("../models/Company");
const Contact = require("../models/Contact");
const Lead = require("../models/Lead");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { SCORING_RULES, ROLES } = require("../utils/constants");
const {
  isDuplicateRecentEvent,
  recalculateCompanyIntent
} = require("../services/intentScoringService");
const { notifyHighIntentCompany } = require("../services/notificationService");

const getActivities = asyncHandler(async (req, res) => {
  const { companyId = "", eventType = "", limit = 50 } = req.query;
  const query = {};
  if (companyId) query.companyId = companyId;
  if (eventType) query.eventType = eventType;

  if (req.user.role === ROLES.SALES_REP) {
    const assigned = await Company.find({ assignedTo: req.user._id }).select("_id").lean();
    const allowedIds = assigned.map((c) => c._id);
    if (companyId) {
      if (!allowedIds.some((id) => String(id) === String(companyId))) {
        return res.json({ success: true, count: 0, activities: [] });
      }
    } else {
      query.companyId = { $in: allowedIds };
    }
  }

  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
  const activities = await Activity.find(query)
    .populate("companyId", "companyName industry intentScore intentClassification")
    .sort({ occurredAt: -1 })
    .limit(limitNum)
    .lean();

  return res.json({
    success: true,
    count: activities.length,
    activities
  });
});

/**
 * Public-facing tracker endpoint for the Demonstration Jewellery ERP website + authenticated tracking.
 * Resolves company, checks for accidental duplicate events, records activity,
 * recalculates intent score on backend, and fires Socket.IO notifications if High Intent is reached.
 */
const recordActivity = asyncHandler(async (req, res) => {
  const {
    companyId,
    visitorId,
    eventType,
    visitedPage,
    sessionId,
    idempotencyKey = "",
    metadata = {},
    createLead = false,
    enquiryName = "",
    enquiryEmail = "",
    enquiryPhone = "",
    enquiryMessage = ""
  } = req.body;

  const rule = SCORING_RULES[eventType];
  if (!rule) {
    throw new ApiError(400, `Unsupported activity eventType: ${eventType}`);
  }

  let company = null;
  if (companyId) {
    company = await Company.findById(companyId);
    if (!company) {
      throw new ApiError(404, "Target company for activity tracking was not found.");
    }
  }

  const prevScore = company ? company.intentScore : 0;
  const normalizedKey = idempotencyKey ? String(idempotencyKey).trim() : "";
  const respondDuplicate = () => {
    return res.status(200).json({
        success: true,
        duplicatePrevented: true,
        message: `Duplicate '${rule.label}' event was ignored to prevent double-counting.`,
        company: company
          ? {
              _id: company._id,
              companyName: company.companyName,
              intentScore: company.intentScore,
              intentClassification: company.intentClassification
            }
          : null
      });
  };

  // Duplicate event protection (idempotencyKey OR 1-minute window for identical company + session + eventType)
  if (company || idempotencyKey) {
    const duplicate = await isDuplicateRecentEvent({
      companyId: company?._id,
      sessionId,
      eventType,
      idempotencyKey: normalizedKey,
      windowMinutes: 1
    });

    if (duplicate) {
      return respondDuplicate();
    }
  }

  let activity;
  try {
    activity = await Activity.create({
    companyId: company ? company._id : null,
    visitorId: visitorId || sessionId,
    eventType,
    visitedPage,
    sessionId,
    idempotencyKey: normalizedKey || undefined,
    pointsAwarded: rule.points,
    metadata: {
      ...metadata,
      enquiryMessage: enquiryMessage || undefined
    }
    });
  } catch (err) {
    // A concurrent request may win the unique-key insert after our pre-check.
    if (normalizedKey && err.code === 11000 && err.keyPattern?.idempotencyKey) {
      return respondDuplicate();
    }
    throw err;
  }

  let scoring = null;
  let updatedCompany = null;
  let createdLead = null;

  if (company) {
    scoring = await recalculateCompanyIntent(company._id);
    updatedCompany = await Company.findById(company._id);

    // Module 8 trigger #1: High-intent company identified
    if (prevScore < 70 && updatedCompany.intentScore >= 70) {
      await notifyHighIntentCompany({
        io: req.app.get("io"),
        company: updatedCompany
      });
    }

    // Module 4 Expected Behaviour #3: Enquiry optionally creates a lead
    if (eventType === "contact_submission" && createLead) {
      let linkedContact = null;
      if (enquiryEmail) {
        linkedContact = await Contact.findOne({
          companyId: company._id,
          email: enquiryEmail.toLowerCase()
        });
        if (!linkedContact && enquiryName) {
          const [firstName, ...rest] = enquiryName.trim().split(" ");
          linkedContact = await Contact.create({
            firstName: firstName || "Website",
            lastName: rest.join(" ") || "Enquirer",
            email: enquiryEmail,
            phone: enquiryPhone || "",
            designation: "Website Enquiry",
            companyId: company._id
          });
        }
      }

      createdLead = await Lead.create({
        title: `${company.companyName} — ERP Demo Website Enquiry`,
        companyId: company._id,
        contactId: linkedContact ? linkedContact._id : null,
        assignedTo: company.assignedTo || null,
        status: "New",
        estimatedValue: 25000,
        source: "Demo Website Enquiry",
        notes: enquiryMessage
          ? [{ text: `Website enquiry: ${enquiryMessage}`, authorName: enquiryName || "Demo Visitor" }]
          : []
      });
    }
  }

  return res.status(201).json({
    success: true,
    duplicatePrevented: false,
    message: `Activity '${rule.label}' recorded (+${rule.points} pts).`,
    activity,
    scoring,
    company: updatedCompany,
    createdLead
  });
});

module.exports = {
  getActivities,
  recordActivity
};
