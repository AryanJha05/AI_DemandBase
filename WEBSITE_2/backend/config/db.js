const mongoose = require("mongoose");
const config = require("./env");

/**
 * Connect to MongoDB using Mongoose.
 * @param {string} [uriOverride] Optional connection URI (used in automated tests).
 */
async function connectDB(uriOverride) {
  const uri = uriOverride || config.mongoUri;
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri);
  return conn;
}

module.exports = connectDB;
