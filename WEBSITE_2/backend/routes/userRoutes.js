const express = require("express");
const { body } = require("express-validator");
const userController = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const { ROLES, ALL_ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect);

router.get("/", authorize(ROLES.ADMIN, ROLES.SALES_MANAGER), userController.getUsers);

router.post(
  "/",
  authorize(ROLES.ADMIN),
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name is required."),
    body("email").isEmail().withMessage("Valid email is required."),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
    body("role").isIn(ALL_ROLES).withMessage("Invalid user role.")
  ],
  validateRequest,
  userController.createUser
);

router.put(
  "/:id",
  authorize(ROLES.ADMIN),
  validateObjectId("id"),
  [
    body("role").optional().isIn(ALL_ROLES).withMessage("Invalid user role.")
  ],
  validateRequest,
  userController.updateUser
);

router.delete("/:id", authorize(ROLES.ADMIN), validateObjectId("id"), userController.deleteUser);

module.exports = router;
