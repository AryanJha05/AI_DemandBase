const User = require("../models/User");
const Task = require("../models/Task");
const Company = require("../models/Company");
const Lead = require("../models/Lead");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");
const { createAndEmitNotifications } = require("../services/notificationService");

async function validateTaskScope(user, { assignedTo, companyId, leadId }) {
  if (user.role !== ROLES.SALES_REP) {
    if (companyId && !await Company.exists({ _id: companyId })) throw new ApiError(400, "Company does not exist.");
    if (leadId && !await Lead.exists({ _id: leadId, ...(companyId ? { companyId } : {}) })) throw new ApiError(400, "Lead does not exist or belongs to another company.");
  } else {
  if (String(assignedTo || "") !== String(user._id)) throw new ApiError(403, "You can only assign tasks to yourself.");
  if (companyId && !await Company.exists({ _id: companyId, assignedTo: user._id })) throw new ApiError(403, "Company is outside your assigned scope.");
  if (leadId && !await Lead.exists({ _id: leadId, assignedTo: user._id, ...(companyId ? { companyId } : {}) })) throw new ApiError(403, "Lead is outside your assigned scope or company.");
  }
  if (!assignedTo || !await User.exists({ _id: assignedTo, isActive: true })) throw new ApiError(400, "Assignee must be an active user.");
}

const getTasks = asyncHandler(async (req, res) => {
  const { status = "", filter = "" } = req.query;
  const query = {};

  if (req.user.role === ROLES.SALES_REP) {
    query.assignedTo = req.user._id;
  }
  if (status && status !== "All") {
    query.status = status;
  }

  // Auto-mark overdue tasks whose dueDate is in the past and not Completed
  await Task.updateMany(
    {
      dueDate: { $lt: new Date() },
      status: { $in: ["Pending", "In Progress"] }
    },
    { $set: { status: "Overdue" } }
  );

  if (filter === "pending_or_overdue") {
    query.status = { $in: ["Pending", "In Progress", "Overdue"] };
  }

  const tasks = await Task.find(query)
    .populate("assignedTo", "name email role")
    .populate("companyId", "companyName")
    .populate("leadId", "title status")
    .sort({ dueDate: 1 })
    .lean();

  res.json({
    success: true,
    count: tasks.length,
    tasks
  });
});

const createTask = asyncHandler(async (req, res) => {
  const assignedTo = req.body.assignedTo || req.user._id;
  await validateTaskScope(req.user, { ...req.body, assignedTo });
  const task = await Task.create({
    ...req.body,
    assignedTo
  });

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email")
    .populate("companyId", "companyName")
    .populate("leadId", "title status");

  // Module 8 trigger #3: Follow-up task approaching its due date (within 48 hours)
  const hoursUntilDue = (new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntilDue <= 48) {
    await createAndEmitNotifications({
      io: req.app.get("io"),
      userIds: [assignedTo],
      type: "task_due",
      title: "Upcoming Follow-Up Task",
      message: `Task "${task.title}" is due soon (${new Date(task.dueDate).toLocaleDateString()}).`,
      relatedCompanyId: task.companyId,
      relatedLeadId: task.leadId
    });
  }

  res.status(201).json({
    success: true,
    message: "Task created successfully.",
    task: populated
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, "Task not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(task.assignedTo) !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only update tasks assigned to you.");
  }

  const allowed = ["title", "description", "assignedTo", "companyId", "leadId", "dueDate", "status"];
  allowed.forEach((f) => {
    if (req.body[f] !== undefined) task[f] = req.body[f];
  });
  await validateTaskScope(req.user, task);
  await task.save();

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email")
    .populate("companyId", "companyName")
    .populate("leadId", "title status");

  res.json({
    success: true,
    message: "Task updated successfully.",
    task: populated
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, "Task not found.");

  if (
    req.user.role === ROLES.SALES_REP &&
    String(task.assignedTo) !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only delete tasks assigned to you.");
  }

  await Task.findByIdAndDelete(task._id);
  res.json({
    success: true,
    message: "Task deleted successfully."
  });
});

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
