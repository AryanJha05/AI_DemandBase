const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { body } = require("express-validator");
const companyController = require("../controllers/companyController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const { ROLES, COMPANY_SIZES, COMPANY_STATUSES } = require("../utils/constants");

const uploadsDir = path.resolve(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `company-${Date.now()}${ext}`);
  }
});

const ALLOWED_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype) && ALLOWED_IMAGE_EXTS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PNG, JPEG, and WEBP image files are allowed."));
    }
  }
});

const router = express.Router();
router.use(protect);

router.get("/", companyController.getCompanies);

router.post(
  "/",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  [
    body("companyName").trim().notEmpty().withMessage("Company name is required."),
    body("industry").trim().notEmpty().withMessage("Industry is required."),
    body("location").trim().notEmpty().withMessage("Location is required."),
    body("companySize").optional().isIn(COMPANY_SIZES).withMessage("Invalid company size."),
    body("status").optional().isIn(COMPANY_STATUSES).withMessage("Invalid company status.")
  ],
  validateRequest,
  companyController.createCompany
);

router.get("/:id", validateObjectId("id"), companyController.getCompanyById);

router.put(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP),
  validateObjectId("id"),
  [
    body("companySize").optional().isIn(COMPANY_SIZES).withMessage("Invalid company size."),
    body("status").optional().isIn(COMPANY_STATUSES).withMessage("Invalid company status.")
  ],
  validateRequest,
  companyController.updateCompany
);

router.delete(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER),
  validateObjectId("id"),
  companyController.deleteCompany
);

router.post(
  "/:id/logo",
  authorize(ROLES.ADMIN, ROLES.SALES_MANAGER),
  validateObjectId("id"),
  upload.single("logo"),
  companyController.uploadCompanyLogo
);

module.exports = router;
