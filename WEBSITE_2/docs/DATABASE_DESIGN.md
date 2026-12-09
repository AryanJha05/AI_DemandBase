# MarketPulse Database Design (MongoDB & Mongoose)

## Collections (9 Core Collections)

1. **`users`**: Application users, bcrypt-hashed passwords, RBAC role (`admin`, `sales_manager`, `sales_rep`, `marketing_manager`), active status, settings.
2. **`companies`**: Target B2B accounts (`companyName`, `website`, `industry`, `location`, `employeeCount`, `annualRevenue`, `companySize`, `status`, `intentScore`, `intentClassification`, `assignedTo`, `isArchived`).
3. **`contacts`**: Decision-makers linked via `companyId` (`firstName`, `lastName`, `email`, `phone`, `designation`).
4. **`leads`**: Sales opportunities linked to `companyId`, `contactId`, and `assignedTo` across 7 stages (`New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost`), with embedded interaction `notes`.
5. **`activities`**: Tracked visitor actions (`companyId`, `visitorId`, `eventType`, `visitedPage`, `sessionId`, `idempotencyKey`, `pointsAwarded`, `metadata`, `occurredAt`). Compound index `{ companyId: 1, sessionId: 1, eventType: 1, occurredAt: -1 }` and sparse unique index `{ idempotencyKey: 1 }` support duplicate event protection.
6. **`campaigns`**: ABM campaign rules (`campaignName`, `description`, `targetIndustry`, `targetLocation`, `minIntentScore`, `targetSizes`, `startDate`, `endDate`, `status`, `createdBy`).
7. **`campaignaccounts`**: Join collection mapping matched companies to campaigns with unique index `{ campaignId: 1, companyId: 1 }`.
8. **`tasks`**: Follow-up items linked to `assignedTo`, `companyId`, and `leadId` (`Pending`, `In Progress`, `Completed`, `Overdue`).
9. **`notifications`**: Persisted alerts delivered via Socket.IO (`userId`, `type`, `title`, `message`, `relatedCompanyId`, `relatedLeadId`, `isRead`).

## Entity Relationship Diagram

```mermaid
erDiagram
  USERS ||--o{ COMPANIES : assigns
  USERS ||--o{ LEADS : owns
  USERS ||--o{ TASKS : assigned
  USERS ||--o{ CAMPAIGNS : creates
  USERS ||--o{ NOTIFICATIONS : receives
  COMPANIES ||--o{ CONTACTS : employs
  COMPANIES ||--o{ LEADS : has
  COMPANIES ||--o{ ACTIVITIES : generates
  COMPANIES ||--o{ CAMPAIGN_ACCOUNTS : targeted_in
  CAMPAIGNS ||--o{ CAMPAIGN_ACCOUNTS : includes
  CONTACTS ||--o{ LEADS : linked_to
  LEADS ||--o{ TASKS : has
```
