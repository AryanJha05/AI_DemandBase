# MarketPulse Implementation Plan

> Workspace: `WEBSITE_2/` | Baseline: `a6b2066c1efc9b2d5f2df3f0dbdad5cdc0be8db3` | Review: 2026-12-11
> Architecture: [ARCHITECTURE.md](ARCHITECTURE.md). Requirements authority: [original project PDF](../PROJECT%20DOCUMENTATION.docx.pdf).
> Status: existing application; incremental validation and completion, not a greenfield build.

## 1. Scope and evidence

Preserve the existing MERN stack, React Context, layered backend, nine collections, four roles, seven lead stages, six scoring rules, score cap and thresholds, API contracts and Docker topology. Do not modify WEBSITE_1 or the original PDF. Changes to architecture require a separate approved ADR. This plan is documentation only.

Evidence: repository README, architecture baseline, TRACEABILITY.md, existing task specifications, backend/frontend package scripts, API test source, Activity schema, activity controller, scoring service and AI service inspected at the baseline commit. The original PDF was retrieved as binary but not independently extracted; requirement alignment is provisional until its contents are checked. No tests, builds or browser workflows were executed for this revision. Traceability labels of Verified are historical documented claims, not fresh test results.

## 2. Current implementation inventory

| Module | Evidence at baseline | Remaining verification |
|---|---|---|
| M1 Auth and users | Traceability; API tests 1–4 include privilege escalation and role checks | All four roles, inactive users, token lifecycle, resource scope |
| M2 Companies | Traceability; API test 5 | Archive relationships, upload security, filters and pagination |
| M3 Contacts/leads | Traceability; API test 6 | Cross-account relationships, assignment and all stage transitions |
| M4 Demo tracker | Traceability; activityController records events and optional enquiry leads | Browser events, public abuse, legitimate repeat visits |
| M5 Intent scoring | Source confirms aggregation by event type, cap 100, 40/70 thresholds, one-minute dedupe; Activity has sparse unique idempotency index; tests 7 & 8 | Concurrent retries, partial failures, index existence and reconciliation |
| M6 Campaigns | Traceability; API test 9 | Audience consistency, unique join records, lifecycle and metric reconciliation |
| M7 Analytics | Traceability; API test 10 covers 8 KPIs and 6 charts | Fixture totals, every role and date boundary |
| M8 Tasks/notifications | Traceability; API tests 11 & 12 | Due dates, socket recipient isolation, reconnect and persistence |
| S12 Optional AI | AI service has deterministic account summary and optional Gemini call; test 13 exists | All five extension contracts, authorization, grounding and provider failure |
| Infrastructure | README documents Compose and manual setup; package scripts exist | Clean clone, health, persistence, build and deployment |

The old plan's recommendation to introduce aggregation and an idempotency key is already reflected in source; do not implement these again. Runtime index creation and concurrency behavior remain unverified. The preserved architecture text retains historical hardening notes verbatim; this inventory supersedes those notes as a status assessment.

## 3. Execution phases

Work in dependency order; do not start a later phase by rewriting a working earlier one. Each phase begins with inspection and failing/reproducible evidence, followed by the smallest justified fix. P0 = release blocker, P1 = correctness, P2 = improvement.

| Phase / priority | Work and affected areas | Acceptance gate |
|---|---|---|
| 0 / P0 Baseline | README, compose.yaml, package lockfiles, original PDF, TRACEABILITY, docs/tasks. Extract PDF, map requirements to current files and actual test names; capture clean startup and test results. | Reproducible environment; requirement gaps recorded; no secrets or destructive operations on real data. |
| 1 / P0 Data integrity | backend/models, DATABASE_DESIGN, config. Check nine schemas, references, indexes, archive rules, ObjectId validation. | Indexes verified in disposable DB; invalid references rejected; archive behavior documented and tested. |
| 2 / P0 Auth and RBAC | auth/user controllers, middleware, all resource routes, AuthContext. Verify registration defaults to sales_rep, admin-only elevated provisioning, expired/malformed JWT, inactive users and cross-rep isolation; define manager/marketing scope using existing policy. | Positive and negative tests for four roles and every protected resource; no unauthorized data exposure. |
| 3 / P1 CRM | company/contact/lead controllers, models and pages. Exercise CRUD, search/filter/sort/pagination, assignment, notes, seven stages, archive and uploads. | End-to-end company → contact → lead → follow-up flow; relationships and scope verified. |
| 4 / P0 Tracking and scoring | activityController, Activity, intentScoringService, notificationService, DemoSitePage. Retain six weights; test duplicate key races, repeat visits, concurrent score updates, failure after event persistence and enquiry creation. Define recoverable reconciliation compatible with standalone MongoDB; do not require transactions without topology approval. | Each accepted event counted once; legitimate repeats counted; 39/40 and 69/70 boundaries and 100 cap correct; retries do not duplicate leads/alerts; recoverable partial failures. |
| 5 / P1 Campaigns | campaign controller/service/models and campaign pages. Validate audience preview/save, unique campaign-company pairs, Draft/Active/Completed, enquiry and conversion attribution. | Expected fixture audience and metrics match stored records; unauthorized actions rejected. |
| 6 / P1 Analytics | analyticsController, DashboardPage. Reconcile eight KPIs and six charts against controlled fixtures, role filters, date boundaries and empty/error states. | Exact expected totals and role isolation; no hardcoded fallback metrics. |
| 7 / P1 Tasks and notifications | task/notification controllers, notificationService, server.js, NotificationContext and pages. Verify due dates, status, assignee scope, persisted-before-emit behavior, authenticated rooms and reconnect. | Correct recipients only; durable history after reconnect; overdue and completion cases pass. |
| 8 / P1 Quality and release | API tests, frontend build, Postman, README, Docker docs. Review CORS, rate limits, uploads, secrets, demo credentials, logging, query performance and backup/restore. | Core tests and build pass; manual demo from clean setup; release blockers closed; no demo credentials in production. |
| 9 / P2 Optional AI | aiService, aiController, aiRoutes and corresponding UI. Validate existing account summary, sales assistant, NL search, advanced signals and campaign copy; verify provider timeout/failure, bounded inputs, output validation and scope. | Core works without API key; AI outputs grounded and role-scoped; no arbitrary query execution or changes to base score. |

## 4. Verification procedure

Use a disposable environment. The current API suite hardcodes mongodb://127.0.0.1:27017/marketpulse_test, clears collections before testing and drops that database afterward. Never point it at valuable data; a Compose-only MongoDB instance may not be reachable at that address. Confirm local isolated MongoDB connectivity first.

```bash
cd WEBSITE_2/backend
npm ci
npm test
cd ../frontend
npm ci
npm run build
```

For manual Docker verification, from WEBSITE_2, create .env from .env.example if missing, set a secure JWT secret, then run:

```bash
docker compose up --build -d
docker compose ps
curl -f http://localhost:5000/api/health
```

Seed only a fresh disposable database; seed clears existing records. Do not run docker compose down -v on valuable data. Verify frontend at localhost:5173 and /demo-site; check persistence across normal restart. Record command, commit, environment, exit status and evidence. Build success does not establish E2E success.

## 5. Definition of done and tracking

For each phase: link requirement IDs and affected files, record observed defect or missing coverage, document minimal change, add regression tests, check role and data boundaries, verify loading/empty/error states, update API/database docs and traceability when relevant, and record manual verification. Mark statuses Not run, In progress, Passed, Failed or Blocked based on fresh evidence. Do not mark a phase complete merely because files exist.

Keep a dated execution log with phase, commit, test command, result, remaining issue and next action. No invented completion percentages or delivery dates. Release only after P0 gates pass and unresolved P1 items are explicitly accepted. Optional AI is not a prerequisite for the core release.

## 6. Historical verification guidance

The following original testing and risk guidance is retained for reference. Where it describes earlier implementation gaps, use the current inventory and source evidence above to determine whether work is still necessary.

### Original testing strategy

Use the existing backend Node test runner and Supertest suite. Add deterministic fixtures and test:

- Registration with invalid/duplicate input; login success/failure; password hashing/change; expired or malformed JWT.
- Every role against allowed and forbidden endpoints, including attempts to access another representative's company, lead, task or notification.
- Company CRUD, archive behavior, filtering, sorting, pagination, ObjectId errors and missing records.
- Contact-company relationships and lead-company/contact/assignee references.
- Each activity event's point value, normalization, classification boundaries (39/40 and 69/70), duplicate retry behavior and legitimate repeat visits.
- Campaign audience preview and saved account matching.
- Analytics KPI/chart totals and role scoping against known fixtures.
- Task status transitions, overdue behavior, notification persistence and socket recipient isolation.
- Frontend production build and API failure/loading/empty states.

Run from `WEBSITE_2/`:

```bash
cd backend
npm ci
npm test

cd ../frontend
npm ci
npm run build
```

A passing build is not equivalent to a passing end-to-end application. Record MongoDB setup and manual workflow checks separately.

### Original risk checklist

These are explicit review targets inferred from the current code shape; they are not claims that a defect has already been reproduced:

1. **Registration privilege boundary:** confirm public registration cannot choose `admin`, `sales_manager` or `marketing_manager`.
2. **Duplicate event semantics:** the current implementation uses a short time-window duplicate query. Align the configured window, comments, docs and tests; prefer an idempotency key to distinguish retries from legitimate repeat visits.
3. **Scoring scale:** the current base score recalculation reads the activity history. Validate expected performance and design a projection/reconciliation path for larger datasets.
4. **Atomicity:** test failures between activity creation, score update, lead creation and notification emission; make the workflow recoverable.
5. **Role scoping:** review every controller and every aggregation branch, not only route-level role declarations. Marketing and manager visibility should match an explicit policy.
6. **Socket authorization:** ensure the token identity/role is current and notifications are emitted only to the intended recipient; reconnect must recover persisted messages.
7. **Seed credentials:** seeded demo passwords are for local evaluation only. Prevent seed accounts and known passwords from being used in production.
8. **Upload security:** validate MIME type and extension, size limits, storage destination and authorization for company logo uploads.
9. **AI extensions:** validate model output before translating it into filters/actions; never allow natural-language input to bypass existing authorization or query constraints.

Resolve these in priority order: authentication/data isolation first, then event/scoring correctness, then analytics and operational hardening.

