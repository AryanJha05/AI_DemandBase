const express = require("express");
const { body } = require("express-validator");
const campaignController = require("../controllers/campaignController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const { ROLES, CAMPAIGN_STATUSES } = require("../utils/constants");

const router = express.Router();
router.use(protect);

router.get(
  "/",
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER, ROLES.SALES_MANAGER),
  campaignController.getCampaigns
);

router.post(
  "/preview-audience",
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  campaignController.previewAudience
);

router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  [
    body("campaignName").trim().notEmpty().withMessage("Campaign name is required."),
    body("description").trim().notEmpty().withMessage("Campaign description is required."),
    body("startDate").isISO8601().withMessage("Valid startDate is required."),
    body("endDate").isISO8601().withMessage("Valid endDate is required."),
    body("status").optional().isIn(CAMPAIGN_STATUSES).withMessage("Invalid campaign status.")
  ],
  validateRequest,
  campaignController.createCampaign
);

router.get(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER, ROLES.SALES_MANAGER),
  validateObjectId("id"),
  campaignController.getCampaignById
);

router.put(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  validateObjectId("id"),
  campaignController.updateCampaign
);

router.delete(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER),
  validateObjectId("id"),
  campaignController.deleteCampaign
);

module.exports = router;
