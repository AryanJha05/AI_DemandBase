const Notification = require("../models/Notification");
const User = require("../models/User");
const { ROLES } = require("../utils/constants");

/**
 * Persists notifications in MongoDB and emits real-time Socket.IO events to connected users.
 */
async function createAndEmitNotifications({
  io,
  userIds,
  roles,
  type = "system",
  title,
  message,
  relatedCompanyId = null,
  relatedLeadId = null
}) {
  let targetIds = Array.isArray(userIds) ? userIds.filter(Boolean).map(String) : [];

  if (Array.isArray(roles) && roles.length) {
    const roleUsers = await User.find({ role: { $in: roles }, isActive: true }).select("_id").lean();
    roleUsers.forEach((u) => targetIds.push(String(u._id)));
  }

  targetIds = [...new Set(targetIds)];
  if (!targetIds.length) return [];

  const docs = await Notification.insertMany(
    targetIds.map((uid) => ({
      userId: uid,
      type,
      title,
      message,
      relatedCompanyId,
      relatedLeadId
    }))
  );

  if (io) {
    docs.forEach((doc) => {
      io.to(`user:${String(doc.userId)}`).emit("notification:new", doc);
    });
  }

  return docs;
}

/**
 * Resolves recipients for company-level notifications (assigned rep + sales managers + admins).
 */
async function notifyHighIntentCompany({ io, company }) {
  const adminsAndManagers = await User.find({
    role: { $in: [ROLES.ADMIN, ROLES.SALES_MANAGER] },
    isActive: true
  })
    .select("_id")
    .lean();

  const recipients = adminsAndManagers.map((u) => String(u._id));
  if (company.assignedTo) {
    recipients.push(String(company.assignedTo));
  }

  return createAndEmitNotifications({
    io,
    userIds: recipients,
    type: "high_intent",
    title: "High-Intent Company Identified",
    message: `${company.companyName} reached an intent score of ${company.intentScore}/100 (${company.intentClassification}).`,
    relatedCompanyId: company._id
  });
}

module.exports = {
  createAndEmitNotifications,
  notifyHighIntentCompany
};
