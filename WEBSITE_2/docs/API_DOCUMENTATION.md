# MarketPulse REST API Documentation

Base URL: `http://localhost:5000/api`  
Authentication: `Authorization: Bearer <JWT_TOKEN>`

## Response Format
- **Success:** `{ "success": true, ... }`
- **Error:** `{ "success": false, "message": "...", "errors": [...] }` (optional validation array)

## Endpoints

### Health
- `GET /api/health` — Service and environment status

### Authentication & Profile
- `POST /api/auth/register` — Register new `sales_rep` user (`name`, `email`, `password`; privileged roles require Admin via `/api/users`)
- `POST /api/auth/login` — Authenticate user and receive JWT
- `GET /api/auth/me` — Fetch current user profile
- `PUT /api/auth/profile` — Update `name`, `department`, `phone`
- `PUT /api/auth/change-password` — Verify `currentPassword` and update bcrypt hash with `newPassword`

### User Management (`admin`, `sales_manager` read)
- `GET /api/users` — List users (optional `?role=sales_rep`)
- `POST /api/users` — Create user (`admin` only)
- `PUT /api/users/:id` — Update role/status/profile (`admin` only)
- `DELETE /api/users/:id` — Delete user (`admin` only)

### Companies
- `GET /api/companies` — Search, filter, sort, and paginate companies (role-scoped for `sales_rep`)
  - Query params: `search`, `industry`, `location`, `companySize` (`Small|Medium|Large`), `status` (`Prospect|Customer|Inactive`), `includeArchived` (`true|false`), `sortBy` (`intentScore|annualRevenue|createdAt|companyName`), `sortOrder` (`asc|desc`), `page`, `limit`
- `POST /api/companies` — Create company (`admin`, `sales_manager`, `sales_rep`)
- `GET /api/companies/:id` — Company profile + intent score breakdown + advanced signals + contacts + leads + activity timeline
- `PUT /api/companies/:id` — Update company details (intent scores are server-computed and cannot be edited directly)
- `DELETE /api/companies/:id?archive=true` — Soft archive (`?archive=true`) or permanently delete company & cascade links (`admin`, `sales_manager`)
- `POST /api/companies/:id/logo` — Multipart logo upload via Multer (`png`, `jpg`, `jpeg`, `webp`, max 2 MB)

### Contacts & Leads
- `GET /api/contacts` — Query params: `search`, `companyId`, `page`, `limit`
- `POST /api/contacts`, `PUT /api/contacts/:id`, `DELETE /api/contacts/:id` — Contact CRUD (scoped to assigned companies for `sales_rep`)
- `GET /api/leads` — Query params: `status` (`New|Contacted|Qualified|Proposal|Negotiation|Converted|Lost`), `companyId`, `assignedTo`, `page`, `limit`
- `POST /api/leads`, `PUT /api/leads/:id`, `POST /api/leads/:id/notes`, `DELETE /api/leads/:id` — Lead lifecycle, assignment, notes, and automatic `Customer` promotion on `Converted`

### Activities & Intent Scoring
- `GET /api/activities/demo-companies` — Minimal public company selector (`_id`, `companyName`, `industry`, `location`) for Module 4 Demo ERP Site
- `GET /api/activities` — Query params: `companyId`, `eventType`, `limit` (role-scoped for `sales_rep`)
- `POST /api/activities` — Publicly callable visitor event collector (`companyId`, `eventType`, `visitedPage`, `sessionId`, optional `idempotencyKey`, optional `createLead` + enquiry details); recalculates normalized `0–100` intent score via MongoDB aggregation and emits Socket.IO notification if `>= 70`

### Campaigns, Tasks, Notifications & Analytics
- `GET /api/campaigns` — Query params: `status` (`Draft|Active|Completed`), `includeArchived`
- `POST /api/campaigns/preview-audience` — Preview matching accounts (`targetIndustry`, `targetLocation`, `minIntentScore`, `targetSizes`)
- `POST /api/campaigns`, `GET /api/campaigns/:id`, `PUT /api/campaigns/:id`, `DELETE /api/campaigns/:id?archive=true`
- `GET /api/tasks` — Query params: `status` (`Pending|In Progress|Completed|Overdue`), `filter=pending_or_overdue`; dynamically marks past-due pending/in-progress tasks as `Overdue`
- `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
- `GET /api/notifications`, `PUT /api/notifications/read-all`, `PUT /api/notifications/:id/read`
- `GET /api/analytics/dashboard` — MongoDB aggregation KPIs (8) and Charts (6), scoped by user role

### Optional AI Extensions (Section 12)
- `GET /api/ai/account-summary/:companyId` (ownership-checked for `sales_rep`)
- `POST /api/ai/assistant` (`{ question }`)
- `POST /api/ai/nl-search` (`{ query }`, ownership-scoped for `sales_rep`)
- `POST /api/ai/campaign-copy` (`admin`, `marketing_manager`)
