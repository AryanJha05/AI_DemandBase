export const ROLE_LABELS = {
  admin: "Admin",
  sales_manager: "Sales Manager",
  sales_rep: "Sales Representative",
  marketing_manager: "Marketing Manager"
};

export const LEAD_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal",
  "Negotiation",
  "Converted",
  "Lost"
];

export const TASK_STATUSES = ["Pending", "In Progress", "Completed", "Overdue"];
export const COMPANY_SIZES = ["Small", "Medium", "Large"];
export const COMPANY_STATUSES = ["Prospect", "Customer", "Inactive"];
export const CAMPAIGN_STATUSES = ["Draft", "Active", "Completed"];

export function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(num);
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
