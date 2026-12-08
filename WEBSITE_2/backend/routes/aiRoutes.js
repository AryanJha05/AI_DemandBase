const express = require("express");
const aiController = require("../controllers/aiController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const { ROLES } = require("../utils/constants");

const router = express.Router();
router.use(protect);

router.get("/account-summary/:companyId", validateObjectId("companyId"), aiController.getAccountSummary);
router.post("/assistant", aiController.askAssistant);
router.post("/nl-search", aiController.naturalLanguageSearch);
router.post("/campaign-copy", authorize(ROLES.ADMIN, ROLES.MARKETING_MANAGER), aiController.generateCampaign);

module.exports = router;
