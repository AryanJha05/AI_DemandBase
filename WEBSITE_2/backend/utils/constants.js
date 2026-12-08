const ROLES = {
  ADMIN: "admin",
  SALES_MANAGER: "sales_manager",
  SALES_REP: "sales_rep",
  MARKETING_MANAGER: "marketing_manager"
};

const ALL_ROLES = Object.values(ROLES);

const COMPANY_SIZES = ["Small", "Medium", "Large"];
const COMPANY_STATUSES = ["Prospect", "Customer", "Inactive"];

const LEAD_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal",
  "Negotiation",
  "Converted",
  "Lost"
];

const TASK_STATUSES = ["Pending", "In Progress", "Completed", "Overdue"];
const CAMPAIGN_STATUSES = ["Draft", "Active", "Completed"];

const ACTIVITY_TYPES = [
  "homepage_visit",
  "product_visit",
  "pricing_visit",
  "brochure_download",
  "contact_submission",
  "repeated_visit"
];

const SCORING_RULES = {
  homepage_visit: { label: "Homepage Visit", points: 5 },
  product_visit: { label: "Product Page Visit", points: 10 },
  pricing_visit: { label: "Pricing Page Visit", points: 20 },
  brochure_download: { label: "Brochure Download", points: 15 },
  contact_submission: { label: "Contact Form Submission", points: 30 },
  repeated_visit: { label: "Repeated Website Visits", points: 10 }
};

const INTENT_CLASSIFICATIONS = {
  LOW: "Low Intent",
  MEDIUM: "Medium Intent",
  HIGH: "High Intent"
};

module.exports = {
  ROLES,
  ALL_ROLES,
  COMPANY_SIZES,
  COMPANY_STATUSES,
  LEAD_STAGES,
  TASK_STATUSES,
  CAMPAIGN_STATUSES,
  ACTIVITY_TYPES,
  SCORING_RULES,
  INTENT_CLASSIFICATIONS
};
