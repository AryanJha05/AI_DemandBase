const Contact = require("../models/Contact");
const Company = require("../models/Company");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const getContacts = asyncHandler(async (req, res) => {
  const { search = "", companyId = "", page = 1, limit = 15 } = req.query;
  const query = {};

  if (companyId) {
    query.companyId = companyId;
  }

  if (req.user.role === ROLES.SALES_REP) {
    const assignedCompanies = await Company.find({ assignedTo: req.user._id }).select("_id").lean();
    const allowedIds = assignedCompanies.map((c) => c._id);
    if (companyId) {
      if (!allowedIds.some((id) => String(id) === String(companyId))) {
        return res.json({
          success: true,
          contacts: [],
          pagination: { total: 0, page: 1, limit: 15, totalPages: 1 }
        });
      }
    } else {
      query.companyId = { $in: allowedIds };
    }
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { designation: regex }
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [contacts, total] = await Promise.all([
    Contact.find(query)
      .populate("companyId", "companyName industry location")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Contact.countDocuments(query)
  ]);

  return res.json({
    success: true,
    contacts,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1
    }
  });
});

const createContact = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.body.companyId);
  if (!company) {
    throw new ApiError(404, "Associated company not found.");
  }
  if (
    req.user.role === ROLES.SALES_REP &&
    String(company.assignedTo || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only add contacts to companies assigned to you.");
  }

  const contact = await Contact.create(req.body);
  const populated = await Contact.findById(contact._id).populate("companyId", "companyName industry");

  res.status(201).json({
    success: true,
    message: "Contact created successfully.",
    contact: populated
  });
});

const updateContact = asyncHandler(async (req, res) => {
  const existing = await Contact.findById(req.params.id).populate("companyId", "assignedTo");
  if (!existing) throw new ApiError(404, "Contact not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(existing.companyId?.assignedTo || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only update contacts for companies assigned to you.");
  }

  const allowed = ["firstName", "lastName", "email", "phone", "designation", "companyId"];
  const updates = Object.fromEntries(allowed.filter(field => req.body[field] !== undefined).map(field => [field, req.body[field]]));
  if (updates.companyId !== undefined) {
    const target = await Company.findById(updates.companyId);
    if (!target) throw new ApiError(404, "Associated company not found.");
    if (req.user.role === ROLES.SALES_REP && String(target.assignedTo || "") !== String(req.user._id)) {
      throw new ApiError(403, "You can only move contacts to companies assigned to you.");
    }
  }
  const contact = await Contact.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  }).populate("companyId", "companyName industry");

  res.json({
    success: true,
    message: "Contact updated successfully.",
    contact
  });
});

const deleteContact = asyncHandler(async (req, res) => {
  const existing = await Contact.findById(req.params.id).populate("companyId", "assignedTo");
  if (!existing) throw new ApiError(404, "Contact not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(existing.companyId?.assignedTo || "") !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only delete contacts for companies assigned to you.");
  }

  await Contact.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: "Contact deleted successfully."
  });
});

module.exports = {
  getContacts,
  createContact,
  updateContact,
  deleteContact
};
