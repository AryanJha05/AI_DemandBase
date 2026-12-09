const jwt = require("jsonwebtoken");
const User = require("../models/User");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../utils/constants");

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
}

function sanitizeUser(userDoc) {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  return obj;
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, department, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  // Public self-registration strictly assigns the least-privileged Sales Representative role.
  // Elevated roles (Admin, Sales Manager, Marketing Manager) must be provisioned by an Admin via /api/users.
  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.SALES_REP,
    department: department || "",
    phone: phone || ""
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: "User registered successfully.",
    token,
    user: sanitizeUser(user)
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }
  if (!user.isActive) {
    throw new ApiError(403, "Your account is currently deactivated. Contact an administrator.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = signToken(user);
  res.json({
    success: true,
    message: "Login successful.",
    token,
    user: sanitizeUser(user)
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, department, phone } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, "User not found.");

  if (name !== undefined) user.name = name;
  if (department !== undefined) user.department = department;
  if (phone !== undefined) user.phone = phone;

  await user.save();
  res.json({
    success: true,
    message: "Profile updated successfully.",
    user: sanitizeUser(user)
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");
  if (!user) throw new ApiError(404, "User not found.");

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, "Current password is incorrect.");
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: "Password changed successfully."
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
};
