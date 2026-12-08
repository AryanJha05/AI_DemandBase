const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

/**
 * Validates that route parameters represent valid MongoDB ObjectIds.
 */
function validateObjectId(...paramNames) {
  const names = paramNames.length ? paramNames : ["id"];
  return (req, res, next) => {
    for (const name of names) {
      const value = req.params[name];
      if (value && !mongoose.Types.ObjectId.isValid(value)) {
        return next(new ApiError(400, `Invalid identifier format for parameter '${name}'.`));
      }
    }
    return next();
  };
}

module.exports = validateObjectId;
