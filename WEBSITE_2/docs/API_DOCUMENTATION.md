# MarketPulse REST API Documentation

Base URL: `http://localhost:5000/api`  
Authentication: `Authorization: Bearer <JWT_TOKEN>`

## Endpoints

### Authentication & Profile
- `POST /api/auth/register` — Register new `sales_rep` user (`name`, `email`, `password`; privileged roles require Admin via `/api/users`)
- `POST /api/auth/login` — Authenticate user and receive JWT
- `GET /api/auth/me` — Fetch current user profile
- `PUT /api/auth/profile` — Update `name`, `department`, `phone`
- `PUT /api/auth/change-password` — Verify current password and update bcrypt hash

### User Management (`admin`, `sales_manager` read)
- `GET /api/users` — List users
- `POST /api/users` — Create user (`admin` only)
- `PUT /api/users/:id` — Update role/status (`admin` only)
- `DELETE /api/users/:id` — Delete user (`admin` only)

### Companies
- `GET /api/companies` — Search, filter (`industry`, `location`, `companySize`, `status`), sort (`intentScore`, `annualRevenue`), paginate (`page`, `limit`)
- `POST /api/companies` — Create company (`admin`, `sales_manager`, `sales_rep`)
- `GET /api/companies/:id` — Company profile + intent breakdown + contacts + leads + activity timeline
- `PUT /api/companies/:id` — Update company details
- `DELETE /api/companies/:id?archive=true` — Archive or permanently delete (`admin`, `sales_manager`)
- `POST /api/companies/:id/logo` — Multipart logo upload via Multer

### Contacts & Leads
- `GET /api/contacts`, `POST /api/contacts`, `PUT /api/contacts/:id`, `DELETE /api/contacts/:id`
- `GET /api/leads`, `POST /api/leads`, `PUT /api/leads/:id`, `POST /api/leads/:id/notes`, `DELETE /api/leads/:id`

### Activities & Intent Scoring
- `GET /api/activities/demo-companies` — Minimal selector list for Module 4 Demo ERP Site
- `GET /api/activities` — List recorded visitor activities (role-scoped for `sales_rep`)
- `POST /api/activities` — Record visitor event (supports `idempotencyKey` + session-window deduplication), recalculate normalized 0–100 intent score via MongoDB aggregation, emit Socket.IO notification if `>= 70`

### Campaigns, Tasks, Notifications & Analytics
- `GET /api/campaigns`, `POST /api/campaigns/preview-audience`, `POST /api/campaigns`, `GET /api/campaigns/:id`, `PUT /api/campaigns/:id`, `DELETE /api/campaigns/:id`
- `GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
- `GET /api/notifications`, `PUT /api/notifications/read-all`, `PUT /api/notifications/:id/read`
- `GET /api/analytics/dashboard` — MongoDB aggregation KPIs (8) and Charts (6)

### Optional AI Extensions (Section 12)
- `GET /api/ai/account-summary/:companyId`
- `POST /api/ai/assistant`
- `POST /api/ai/nl-search`
- `POST /api/ai/campaign-copy`
