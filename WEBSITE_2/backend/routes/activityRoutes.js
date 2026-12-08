const express = require("express");
const { body } = require("express-validator");
const Company = require("../models/Company");
const activityController = require("../controllers/activityController");
const { protect } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const asyncHandler = require("../utils/asyncHandler");
const { ACTIVITY_TYPES } = require("../utils/constants");

const router = express.Router();

// Minimal public selector list for the Module 4 demonstration ERP website
router.get(
  "/demo-companies",
  asyncHandler(async (_req, res) => {
    const companies = await Company.find({ isArchived: false })
      .select("companyName industry location")
      .sort({ companyName: 1 })
      .lean();
    res.json({ success: true, companies });
  })
);

router.get("/", protect, activityController.getActivities);

// Publicly callable from the Demonstration ERP Website (Module 4) or authenticated client
router.post(
  "/",
  [
    body("eventType").isIn(ACTIVITY_TYPES).withMessage("Invalid activity eventType."),
    body("visitedPage").trim().notEmpty().withMessage("visitedPage is required."),
    body("sessionId").trim().notEmpty().withMessage("sessionId is required."),
    body("companyId").optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage("Invalid companyId.")
  ],
  validateRequest,
  activityController.recordActivity
);

module.exports = router;
