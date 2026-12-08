const jwt = require("jsonwebtoken");
const User = require("../models/User");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Verifies JWT from Authorization Bearer header and attaches user to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required. Missing Bearer token.");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new ApiError(401, "Authentication required. Empty token.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch (err) {
    throw new ApiError(401, "Invalid or expired authentication token.");
  }

  const user = await User.findById(decoded.id).select("-password");
  if (!user) {
    throw new ApiError(401, "User associated with this token no longer exists.");
  }
  if (!user.isActive) {
    throw new ApiError(403, "User account has been deactivated.");
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to specified user roles.
 * @param {...string} allowedRoles
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required."));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. Role '${req.user.role}' is not permitted to perform this action.`
        )
      );
    }
    return next();
  };
}

module.exports = { protect, authorize };
