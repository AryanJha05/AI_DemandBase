const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");

const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  // Sales managers primarily fetch sales representatives for assignments
  if (req.user.role === ROLES.SALES_MANAGER && req.query.role) {
    filter.role = req.query.role;
  } else if (req.query.role) {
    filter.role = req.query.role;
  }

  const users = await User.find(filter).select("-password").sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    count: users.length,
    users
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, department, phone } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "A user with this email already exists.");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || ROLES.SALES_REP,
    department: department || "",
    phone: phone || ""
  });

  const safeUser = user.toObject();
  delete safeUser.password;

  res.status(201).json({
    success: true,
    message: "User account created successfully.",
    user: safeUser
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { name, role, isActive, department, phone, systemSettings } = req.body;
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new ApiError(404, "User not found.");

  if (name !== undefined) user.name = name;
  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  if (department !== undefined) user.department = department;
  if (phone !== undefined) user.phone = phone;
  if (systemSettings !== undefined) {
    user.systemSettings = { ...user.systemSettings, ...systemSettings };
  }

  await user.save();
  res.json({
    success: true,
    message: "User updated successfully.",
    user
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    throw new ApiError(400, "Administrators cannot delete their own active account.");
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, "User not found.");

  res.json({
    success: true,
    message: "User deleted successfully."
  });
});

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser
};
