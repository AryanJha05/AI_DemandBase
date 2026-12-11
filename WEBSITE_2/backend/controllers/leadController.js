const User = require("../models/User");
const Lead = require("../models/Lead");
const Company = require("../models/Company");
const Contact = require("../models/Contact");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");
const { createAndEmitNotifications } = require("../services/notificationService");

const getLeads = asyncHandler(async (req, res) => {
  const { status = "", companyId = "", assignedTo = "", page = 1, limit = 25 } = req.query;
  const query = {};

  if (req.user.role === ROLES.SALES_REP) {
    query.assignedTo = req.user._id;
  } else if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  if (status && status !== "All") query.status = status;
  if (companyId) query.companyId = companyId;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
  const skip = (pageNum - 1) * limitNum;

  const [leads, total] = await Promise.all([
    Lead.find(query)
      .populate("companyId", "companyName intentScore intentClassification location")
      .populate("contactId", "firstName lastName designation email")
      .populate("assignedTo", "name email role")
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Lead.countDocuments(query)
  ]);

  res.json({
    success: true,
    leads,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1
    }
  });
});

const createLead = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.body.companyId);
  if (!company) {
    throw new ApiError(404, "Associated company not found.");
  }

  if (req.user.role === ROLES.SALES_REP && String(company.assignedTo || "") !== String(req.user._id)) {
    throw new ApiError(403, "You can only create leads for companies assigned to you.");
  }
  if (req.user.role === ROLES.SALES_REP && req.body.assignedTo && String(req.body.assignedTo) !== String(req.user._id)) {
    throw new ApiError(403, "You can only assign leads to yourself.");
  }
  if (req.body.contactId && !await Contact.exists({ _id: req.body.contactId, companyId: company._id })) {
    throw new ApiError(400, "Contact must belong to the lead company.");
  }

  const assignedTo = req.body.assignedTo || (req.user.role === ROLES.SALES_REP ? req.user._id : company.assignedTo);

  if (assignedTo && !await User.exists({ _id: assignedTo, isActive: true })) throw new ApiError(400, "Assignee must be an active user.");
  const lead = await Lead.create({
    ...req.body,
    assignedTo: assignedTo || null
  });

  const populated = await Lead.findById(lead._id)
    .populate("companyId", "companyName intentScore")
    .populate("contactId", "firstName lastName designation")
    .populate("assignedTo", "name email");

  if (assignedTo) {
    await createAndEmitNotifications({
      io: req.app.get("io"),
      userIds: [assignedTo],
      type: "lead_assigned",
      title: "New Lead Assigned",
      message: `Lead "${lead.title}" for ${company.companyName} has been assigned to you.`,
      relatedCompanyId: company._id,
      relatedLeadId: lead._id
    });
  }

  res.status(201).json({
    success: true,
    message: "Lead created successfully.",
    lead: populated
  });
});

const updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id).populate("companyId", "companyName");
  if (!lead) throw new ApiError(404, "Lead not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(lead.assignedTo || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only update leads assigned to you.");
  }

  if (req.user.role === ROLES.SALES_REP && req.body.assignedTo !== undefined && String(req.body.assignedTo || "") !== String(req.user._id)) {
    throw new ApiError(403, "You cannot reassign this lead.");
  }
  if (req.body.contactId && !await Contact.exists({ _id: req.body.contactId, companyId: lead.companyId?._id })) {
    throw new ApiError(400, "Contact must belong to the lead company.");
  }

  if (req.body.assignedTo && !await User.exists({ _id: req.body.assignedTo, isActive: true })) throw new ApiError(400, "Assignee must be an active user.");
  const previousStatus = lead.status;
  const previousAssignee = lead.assignedTo ? String(lead.assignedTo) : null;

  const allowedUpdates = ["title", "contactId", "assignedTo", "status", "estimatedValue", "followUpDate"];
  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) {
      lead[field] = req.body[field];
    }
  });

  await lead.save();

  // If lead converted, promote company status to Customer
  if (lead.status === "Converted" && lead.companyId) {
    await Company.findByIdAndUpdate(lead.companyId._id, { status: "Customer" });
  }

  const io = req.app.get("io");
  if (lead.status !== previousStatus) {
    await createAndEmitNotifications({
      io,
      userIds: [lead.assignedTo],
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER],
      type: "lead_status",
      title: "Lead Status Changed",
      message: `Lead "${lead.title}" moved from ${previousStatus} to ${lead.status}.`,
      relatedCompanyId: lead.companyId?._id,
      relatedLeadId: lead._id
    });
  }

  if (lead.assignedTo && String(lead.assignedTo) !== previousAssignee) {
    await createAndEmitNotifications({
      io,
      userIds: [lead.assignedTo],
      type: "lead_assigned",
      title: "Lead Assigned to You",
      message: `Lead "${lead.title}" has been assigned to you.`,
      relatedCompanyId: lead.companyId?._id,
      relatedLeadId: lead._id
    });
  }

  const populated = await Lead.findById(lead._id)
    .populate("companyId", "companyName intentScore intentClassification")
    .populate("contactId", "firstName lastName designation")
    .populate("assignedTo", "name email");

  res.json({
    success: true,
    message: "Lead updated successfully.",
    lead: populated
  });
});

const addLeadNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw new ApiError(404, "Lead not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(lead.assignedTo || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only add notes to leads assigned to you.");
  }

  lead.notes.unshift({
    text: req.body.text,
    author: req.user._id,
    authorName: req.user.name
  });
  await lead.save();

  res.status(201).json({
    success: true,
    message: "Note added to lead.",
    notes: lead.notes
  });
});

const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);
  if (!lead) throw new ApiError(404, "Lead not found.");

  res.json({
    success: true,
    message: "Lead deleted successfully."
  });
});

module.exports = {
  getLeads,
  createLead,
  updateLead,
  addLeadNote,
  deleteLead
};
