const Notification = require("../models/Notification");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .populate("relatedCompanyId", "companyName intentScore")
    .populate("relatedLeadId", "title status")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  res.json({
    success: true,
    unreadCount,
    notifications
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notif) throw new ApiError(404, "Notification not found.");

  res.json({
    success: true,
    notification: notif
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  res.json({
    success: true,
    message: "All notifications marked as read."
  });
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
