const express = require("express");
const { body } = require("express-validator");
const leadController = require("../controllers/leadController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const { ROLES, LEAD_STAGES } = require("../utils/constants");

const router = express.Router();
router.use(protect);

router.get("/", authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP), leadController.getLeads);

router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  [
    body("title").trim().notEmpty().withMessage("Lead title is required."),
    body("companyId").isMongoId().withMessage("Valid companyId is required."),
    body("status").optional().isIn(LEAD_STAGES).withMessage("Invalid lead stage.")
  ],
  validateRequest,
  leadController.createLead
);

router.put(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  validateObjectId("id"),
  [
    body("status").optional().isIn(LEAD_STAGES).withMessage("Invalid lead stage.")
  ],
  validateRequest,
  leadController.updateLead
);

router.post(
  "/:id/notes",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  validateObjectId("id"),
  [body("text").trim().notEmpty().withMessage("Note text is required.")],
  validateRequest,
  leadController.addLeadNote
);

router.delete(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER),
  validateObjectId("id"),
  leadController.deleteLead
);

module.exports = router;
