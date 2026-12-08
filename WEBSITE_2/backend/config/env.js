const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/marketpulse",
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === "test" ? "test_jwt_secret_marketpulse" : ""),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  openaiApiKey: process.env.OPENAI_API_KEY || ""
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET environment variable is required.");
}

module.exports = config;
