const express = require("express");
const { body } = require("express-validator");
const contactController = require("../controllers/contactController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../utils/constants");

const router = express.Router();
router.use(protect);

router.get("/", authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP), contactController.getContacts);

router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  [
    body("firstName").trim().notEmpty().withMessage("First name is required."),
    body("lastName").trim().notEmpty().withMessage("Last name is required."),
    body("email").isEmail().withMessage("Valid email is required."),
    body("designation").trim().notEmpty().withMessage("Designation is required."),
    body("companyId").isMongoId().withMessage("Valid companyId is required.")
  ],
  validateRequest,
  contactController.createContact
);

router.put(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  validateObjectId("id"),
  contactController.updateContact
);

router.delete(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  validateObjectId("id"),
  contactController.deleteContact
);

module.exports = router;
