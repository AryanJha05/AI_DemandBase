import React from "react";

export default function IntentBadge({ score = 0, classification }) {
  const label =
    classification ||
    (score >= 70 ? "High Intent" : score >= 40 ? "Medium Intent" : "Low Intent");

  const cls =
    score >= 70 ? "badge badge-high" : score >= 40 ? "badge badge-medium" : "badge badge-low";

  return (
    <span className={cls}>
      {score}/100 · {label}
    </span>
  );
}
