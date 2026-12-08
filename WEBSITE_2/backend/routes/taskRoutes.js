const express = require("express");
const { body } = require("express-validator");
const taskController = require("../controllers/taskController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const { ROLES, TASK_STATUSES } = require("../utils/constants");

const router = express.Router();
router.use(protect);
router.use(authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP));

router.get("/", taskController.getTasks);

router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Task title is required."),
    body("dueDate").isISO8601().withMessage("Valid dueDate is required."),
    body("status").optional().isIn(TASK_STATUSES).withMessage("Invalid task status.")
  ],
  validateRequest,
  taskController.createTask
);

router.put(
  "/:id",
  validateObjectId("id"),
  [
    body("status").optional().isIn(TASK_STATUSES).withMessage("Invalid task status.")
  ],
  validateRequest,
  taskController.updateTask
);

router.delete("/:id", validateObjectId("id"), taskController.deleteTask);

module.exports = router;
