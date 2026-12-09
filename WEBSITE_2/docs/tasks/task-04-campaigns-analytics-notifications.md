# Task 04: Campaigns, Analytics Dashboard, Tasks & Real-Time Notifications

## Objective
Implement ABM marketing campaign targeting, MongoDB-aggregated dashboard analytics, follow-up task management, and persistent Socket.IO notifications.

## Requirements
1. Campaigns match companies by industry, location, minimum intent score, and sizes, storing unique `(campaignId, companyId)` pairs in `CampaignAccounts` and computing targeted companies, contacts, enquiries, converted leads, and conversion rate.
2. `GET /api/analytics/dashboard` uses MongoDB aggregation pipelines for all 8 KPIs and 6 charts, scoped by user role.
3. Tasks support `Pending`, `In Progress`, `Completed`, `Overdue` with automatic overdue transition.
4. Notifications persist to MongoDB before emitting Socket.IO `notification:new` events to authenticated `user:<id>` rooms.

## Technical Constraints
- Dashboard metrics must come strictly from MongoDB records; never hardcode fallback chart numbers.

## Expected Files
- `backend/services/campaignService.js`, `notificationService.js`, `aiService.js`
- `backend/controllers/campaignController.js`, `analyticsController.js`, `taskController.js`, `notificationController.js`, `aiController.js`
- `backend/server.js`
- `frontend/src/pages/DashboardPage.jsx`, `CampaignsPage.jsx`, `CampaignDetailsPage.jsx`, `TasksPage.jsx`, `NotificationsPage.jsx`

## Acceptance Criteria
- High-intent crossings, lead assignments, stage changes, due tasks, and campaign goals persist notifications and emit Socket.IO events to authorized recipients.
- All 6 Recharts visualizations render live API data.

## Out of Scope
- External SMTP email dispatch or paid ad-network integrations.
