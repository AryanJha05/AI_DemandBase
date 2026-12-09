# MarketPulse Architecture & Implementation Plan

> **Project:** MarketPulse — AI-Powered B2B Sales & Marketing Intelligence Platform  
> **Repository:** [AryanJha05/AI_DemandBase](https://github.com/AryanJha05/AI_DemandBase)  
> **Implementation workspace:** `WEBSITE_2/`  
> **Source specification:** `WEBSITE_2/PROJECT DOCUMENTATION.docx.pdf`  
> **Status:** Architecture baseline and phased delivery plan; implementation status below is based on repository inspection, not a claim that every workflow has been fully validated.

## 1. Purpose and scope

MarketPulse is an educational B2B account-based marketing (ABM) and go-to-market intelligence application inspired by Demandbase. Its demonstration business sells Jewellery ERP software. The application brings company accounts, contacts, sales leads, website engagement, buying intent, marketing campaigns, tasks, notifications, and analytics into one workflow.

The project must remain a **MERN application**:

- **Frontend:** React, JavaScript, React Router, Axios, Recharts, Socket.IO Client.
- **Backend:** Node.js, Express, REST APIs, Mongoose, JWT, bcrypt.
- **Database:** MongoDB (local or Atlas).
- **Supporting tools:** Git/GitHub, Postman, Socket.IO, Multer.

The required core modules are authentication/user management, companies, contacts/leads, visitor activity tracking, intent scoring, campaigns, analytics, tasks, and notifications. AI summaries, AI sales assistance, natural-language search, advanced intent scoring, and AI campaign copy are optional extensions and should follow a stable core workflow.

## 2. Repository baseline

The repository currently has two website workspaces:

- `WEBSITE_1/`: standalone HTML/CSS/JavaScript website.
- `WEBSITE_2/`: the MarketPulse MERN application and its project documentation.

**Treat `WEBSITE_2/` as the active full-stack application.** Keep `WEBSITE_1/` intact unless a separate migration decision is made; do not mix its static assets into the MERN application.

The inspected `WEBSITE_2/` baseline already contains:

- Express application/server, MongoDB connection/configuration, controllers, routes, middleware, Mongoose models, services, seed script, and a Node test-runner/Supertest test suite.
- React/Vite entrypoint, API client, authentication and notification contexts, protected-route/layout components, application pages, and responsive stylesheet.
- Database and API documentation plus a Postman collection.
- Existing modules for activity recording, intent scoring, campaign matching, analytics, and Socket.IO notifications.
- AI extension routes/service code.

This means the immediate engineering task is **not to scaffold a second application**. It is to validate the existing implementation against the specification, close correctness/security gaps, and evolve it in small reviewable increments.

## 3. Target system architecture

### 3.1 Logical architecture

```mermaid
flowchart TB
  subgraph Client["React client (Vite)"]
    UI["Pages and reusable UI"]
    ROUTER["React Router + ProtectedRoute"]
    AUTH["AuthContext / API client"]
    NOTIFY["NotificationContext + Socket.IO client"]
    DEMO["Jewellery ERP demo website / tracker"]
    UI --> ROUTER
    ROUTER --> AUTH
    UI --> NOTIFY
    DEMO --> AUTH
  end

  subgraph Server["Node.js + Express application"]
    API["REST API routes"]
    MW["JWT authentication / RBAC / validation"]
    CTRL["Controllers"]
    SVC["Domain services"]
    SOCKET["Socket.IO gateway"]
    API --> MW --> CTRL --> SVC
    SVC <--> SOCKET
  end

  subgraph Data["MongoDB"]
    USERS[("Users")]
    COMPANIES[("Companies")]
    CONTACTS[("Contacts")]
    LEADS[("Leads")]
    ACTIVITIES[("Activities")]
    CAMPAIGNS[("Campaigns")]
    CAMPAIGN_ACCOUNTS[("CampaignAccounts")]
    TASKS[("Tasks")]
    NOTIFICATIONS[("Notifications")]
  end

  AUTH <-->|HTTPS JSON| API
  DEMO -->|Activity event| API
  NOTIFY <-->|Authenticated socket| SOCKET
  SVC <--> USERS
  SVC <--> COMPANIES
  SVC <--> CONTACTS
  SVC <--> LEADS
  SVC <--> ACTIVITIES
  SVC <--> CAMPAIGNS
  SVC <--> CAMPAIGN_ACCOUNTS
  SVC <--> TASKS
  SVC <--> NOTIFICATIONS
```

### 3.2 Request lifecycle

1. The React application calls the Express REST API through the shared Axios client.
2. Public endpoints are limited to explicitly public flows (for example, login and the demo-site activity collector). Protected routes pass through JWT verification.
3. Authorization middleware checks the current user's role and resource ownership/scope. Frontend route guards improve navigation but are not a security boundary.
4. Controllers validate request intent, call domain services, and return consistent JSON/HTTP responses.
5. Services own business rules and coordinate Mongoose models. Controllers should not duplicate scoring, campaign matching, or notification rules.
6. MongoDB stores source records and durable notifications. Socket.IO sends low-latency notification events to authenticated user rooms.
7. React refreshes or updates affected views and presents loading, empty, success, and failure states.

### 3.3 Backend responsibility boundaries

| Layer | Responsibility | Examples |
|---|---|---|
| Routes | HTTP method/path and middleware composition | `companyRoutes`, `leadRoutes` |
| Middleware | Authentication, role checks, request/ObjectId validation, error handling | `protect`, `authorize` |
| Controllers | HTTP input/output orchestration | `companyController`, `activityController` |
| Services | Reusable business rules and multi-model workflows | `intentScoringService`, `campaignService`, `notificationService` |
| Models | Schema, validation, references, indexes | `Company`, `Activity`, `Campaign` |
| Config/utilities | Environment, database connection, constants, API errors | `config/`, `utils/` |

Keep route files declarative. Do not put scoring calculations or campaign audience matching directly in React components or route handlers.

## 4. Domain model and data relationships

Use the nine collections already documented in `DATABASE_DESIGN.md`. Store references for relationships that are queried independently; use embedded arrays only for bounded child data such as lead notes.

| Collection | Key relationships and responsibility |
|---|---|
| `users` | Application identity, hashed password, role, active state and profile |
| `companies` | B2B account, firmographic attributes, owner, lifecycle state and current intent score |
| `contacts` | Belongs to one company; decision-maker details |
| `leads` | Belongs to a company; optionally references a contact and assigned sales representative |
| `activities` | Visitor/session event; optionally associated with a known demo company |
| `campaigns` | Marketing campaign definition and audience criteria |
| `campaignaccounts` | Join records between a campaign and each matched company |
| `tasks` | Follow-up owned by a user and optionally linked to a company/lead |
| `notifications` | Durable notification for a recipient; may reference a company or lead |

### 4.1 Relationship overview

```mermaid
erDiagram
  USERS ||--o{ COMPANIES : owns_or_assigns
  USERS ||--o{ LEADS : assigned_to
  USERS ||--o{ TASKS : assigned_to
  USERS ||--o{ CAMPAIGNS : created_by
  USERS ||--o{ NOTIFICATIONS : receives
  COMPANIES ||--o{ CONTACTS : has
  COMPANIES ||--o{ LEADS : generates
  COMPANIES ||--o{ ACTIVITIES : receives
  COMPANIES ||--o{ CAMPAIGNACCOUNTS : targeted
  CAMPAIGNS ||--o{ CAMPAIGNACCOUNTS : includes
  CONTACTS o|--o{ LEADS : associated
  LEADS ||--o{ TASKS : followed_up_by
```

### 4.2 Indexing and data integrity

Preserve and verify the indexes defined by the Mongoose schemas. At minimum, query patterns should be supported for:

- Unique user email.
- Company status/archive state, industry, location, size, owner, and intent score.
- Contact `companyId` and normalized email.
- Lead `assignedTo`, `companyId`, and status.
- Activity `companyId`, `sessionId`, `eventType`, and event time.
- Unique campaign-account pair `{ campaignId, companyId }`.
- Task assignee, status, and due date.
- Notification recipient, read state, and creation time.

Use schema validation and backend request validation together. Validate ObjectIds before database access, constrain pagination values, normalize email addresses, and avoid returning password hashes or internal secrets.

## 5. Core business workflows

### 5.1 Authentication and role-based access

Supported roles from the specification:

- `admin`: user administration and application-wide visibility.
- `sales_manager`: team oversight, assignment, sales reporting.
- `sales_rep`: assigned accounts/leads, interactions and follow-ups.
- `marketing_manager`: campaign creation, audience selection and marketing reporting.

Authorization must be enforced on every protected backend endpoint. A role matrix is a starting point; resource-level ownership checks are also required.

| Capability | Admin | Sales manager | Sales rep | Marketing manager |
|---|---:|---:|---:|---:|
| Manage users/roles | Full | Team scope as permitted | No | No |
| View companies | All | Team/all per policy | Assigned | Audience/read scope |
| Assign accounts/leads | Full | Team | Own work only | No |
| Manage contacts | Full | Team | Assigned accounts | Read for targeting |
| Manage lead stages/notes | Full | Team | Assigned leads | Read-only reporting |
| Manage campaigns | Full | Read | No | Full |
| View analytics | Global | Sales/team | Own scope | Campaign scope |
| Manage own tasks | Full | Full/team | Own | Own |

The final matrix should be reflected in route middleware and service-level query filters, not only in this table or frontend navigation.

**Security check before release:** public registration must not allow a caller to self-assign a privileged role. If role selection is needed for seeded/demo users, constrain it to an admin-only user-management flow or a controlled development seed. Verify JWT expiry/secret configuration, password-change behavior, inactive-user rejection, rate limits, CORS allowlist, and safe error responses.

### 5.2 Company, contact and lead lifecycle

1. Authorized users create or import a prospect company.
2. Company records are searchable, filterable, sortable and server-paginated.
3. Contacts are linked to the company.
4. A lead is created with a company, optional contact, assigned representative, estimated value and source.
5. Sales representatives move leads through `New → Contacted → Qualified → Proposal → Negotiation → Converted/Lost`.
6. Notes and tasks record interactions and next steps.
7. Company details show firmographics, contacts, leads, activity history and intent breakdown.

Use soft archive for company records where history must remain available. Define what happens to related records when a company is archived or permanently removed; avoid silent orphan references.

### 5.3 Visitor tracking and intent scoring

The demonstration Jewellery ERP website records the specified events: homepage visit, product page visit, pricing page visit, brochure download, contact form submission and repeat visit. For this educational project, visitor-to-company association is explicit/simulated; do not implement IP-based company identification.

Initial scoring rules from the specification:

| Event | Points |
|---|---:|
| Homepage visit | +5 |
| Product page visit | +10 |
| Pricing page visit | +20 |
| Brochure download | +15 |
| Contact form submission | +30 |
| Repeated website visit | +10 |

The backend owns scoring. The raw points are accumulated from accepted activity records, the displayed score is capped at 100, and classification is Low (0–39), Medium (40–69), or High (70–100).

**Event processing flow:**

```mermaid
flowchart TD
  A["Demo site sends event"] --> B["Validate event and company/session"]
  B --> C{"Duplicate event?"}
  C -->|Yes| D["Return duplicate acknowledgement"]
  C -->|No| E["Persist activity"]
  E --> F["Recalculate company score"]
  F --> G["Update score and classification"]
  G --> H{"Crossed high-intent threshold?"}
  H -->|Yes| I["Persist and emit notification"]
  H -->|No| J["Return updated score"]
  I --> J
```

**Hardening requirement:** the current service uses a recent-event time-window check and recalculates the score by reading a company's activity history. Before production/demo sign-off:
- Prefer a client-generated idempotency/event ID with a unique database index so legitimate repeat visits are not accidentally suppressed and retried requests cannot double-count.
- Define the repeat-visit rule explicitly (for example, a new session or configured time boundary) and test it.
- Make activity persistence, score update, and high-intent transition handling resilient to retries and partial failures; use a MongoDB transaction where deployment topology supports it, or a recoverable/recomputable workflow.
- Avoid an unbounded full-history read on every event as data grows. Aggregate by company/event type or maintain a safe score projection with a reconciliation job.
- Keep the documented initial scoring rules distinct from the optional advanced priority signals in Section 12.4. Do not silently change the base score.

### 5.4 Campaign targeting

1. Marketing manager defines campaign metadata and audience rules (industry, location, minimum intent, company size).
2. Backend previews the matching company set.
3. On save, persist campaign-account join records with a unique campaign/company pair.
4. Campaign details show targeted companies and contacts plus enquiry and converted-lead counts.
5. Campaign status follows Draft, Active, Completed.

Email delivery and ad-platform integrations are not mandatory. Engagement can be simulated/recorded through the demo site as specified.

### 5.5 Analytics, tasks and notifications

Analytics must come from MongoDB records, not hardcoded frontend values. Use aggregation pipelines for KPIs and charts: leads by stage, companies by industry, monthly lead creation, campaign performance, high-intent accounts, and representative performance. Apply the same role and ownership filters to every metric and chart.

Tasks support Pending, In Progress, Completed and Overdue, with due dates and optional company/lead links. Persist notifications before emitting Socket.IO events. Authenticate socket handshakes, join each connection to its user room, and emit only to authorized recipients. The client must also fetch persisted notifications on reconnect/page load; sockets are a delivery channel, not the source of truth.

## 6. API organization

Base path: `/api`. Protected requests use `Authorization: Bearer <JWT>`.

| Resource | Representative endpoints |
|---|---|
| Auth/profile | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/change-password` |
| Users | `GET /users`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id` |
| Companies | `GET /companies`, `POST /companies`, `GET /companies/:id`, `PUT /companies/:id`, `DELETE /companies/:id` |
| Contacts | `GET /contacts`, `POST /contacts`, `PUT /contacts/:id`, `DELETE /contacts/:id` |
| Leads | `GET /leads`, `POST /leads`, `PUT /leads/:id`, `POST /leads/:id/notes` |
| Activities | `GET /activities`, `POST /activities` |
| Campaigns | `GET /campaigns`, `POST /campaigns/preview-audience`, `POST /campaigns`, `GET /campaigns/:id`, `PUT /campaigns/:id` |
| Tasks | `GET /tasks`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id` |
| Notifications | `GET /notifications`, `PUT /notifications/:id/read`, `PUT /notifications/read-all` |
| Analytics | `GET /analytics/dashboard` |
| Optional AI | `GET /ai/account-summary/:companyId`, `POST /ai/assistant`, `POST /ai/nl-search`, `POST /ai/campaign-copy` |

Keep `API_DOCUMENTATION.md` synchronized with actual route definitions and response contracts. Use consistent success/error response shapes and appropriate HTTP status codes. Add query parameter documentation for search, filters, sorting and pagination.

## 7. Frontend architecture

The React application should keep the existing feature-oriented structure:

- `api/`: one Axios client, base URL, token attachment and centralized unauthorized handling.
- `context/`: authentication state and notification/socket state.
- `components/`: shared layout, protected routes, modal, pagination, intent badges, loading/empty/error blocks.
- `pages/`: dashboard, companies/details, contacts, leads, campaigns/details, tasks, notifications, user management, profile, login/register and demo ERP site.
- `styles/`: shared responsive design tokens and component styling.

Frontend rules:

1. Use route guards for user experience, but always rely on backend authorization for access control.
2. Keep API calls out of presentational components where practical; use page-level data hooks/services for repeatable loading and mutation behavior.
3. Every async page should handle loading, empty, success and error states.
4. Use server-side pagination and debounced search for large company/lead/contact lists.
5. Validate forms on both client and server.
6. Refresh or invalidate affected data after create/update/archive actions.
7. Avoid showing charts with placeholder values when an API fails; show a visible error/empty state instead.
8. Keep the demo-site tracker isolated from authenticated CRM pages and send only the event payload required by the backend.

## 8. Phased implementation and acceptance plan

The repository already contains a substantial implementation baseline. The phases below therefore describe **validation and completion work**, not a promise that all code must be rewritten.

| Phase | Work items | Acceptance criteria |
|---|---|---|
| 0. Baseline audit | Confirm active app is `WEBSITE_2`; install from lockfiles; inspect environment, routes, models and seed data | Fresh clone setup documented; no secrets committed; app startup behavior recorded |
| 1. Architecture/data | Reconcile Mongoose schemas, references, indexes and ERD with requirements | All nine collections documented; required fields, enums, indexes and archive behavior verified |
| 2. Auth/RBAC | Exercise registration/login/logout/profile/password change and each role's route/resource scope | Invalid/expired tokens rejected; passwords hashed; privileged role escalation blocked; cross-user access tests pass |
| 3. CRM | Verify company CRUD/search/filter/sort/pagination, contacts, lead stages/assignment/notes | Company/contact/lead lifecycle works against MongoDB; ownership and role scope tests pass |
| 4. Tracking/scoring | Verify demo-site events, company association, duplicate protection, score breakdown and threshold transition | Each event awards documented points once; cap/classification correct; retry and repeated-visit tests pass |
| 5. Campaigns | Verify audience preview, saved target accounts, campaign lifecycle and analytics | Target criteria match expected fixtures; unique join records; enquiry/conversion metrics reconcile |
| 6. Analytics | Verify all eight KPIs and six charts with controlled fixtures and role-scoped data | No hardcoded metrics; totals reconcile with database; sales rep cannot see another rep's records |
| 7. Tasks/notifications | Verify task assignment/status/due dates, persisted notifications and authenticated sockets | Notification is persisted before emit; correct recipient only; reconnect loads notification history |
| 8. Quality/release | API integration tests, frontend production build, security review, Postman and setup docs | Test/build commands pass; no credentials in repo; demo workflow can be completed from a clean environment |
| 9. Optional AI | Add account summary, sales assistant, natural-language filters and campaign copy behind service boundaries | AI is additive, role-protected, validated, observable and never required for core CRM workflows |

### Definition of done for each module

- Backend validation and authorization are implemented.
- Success and failure cases have automated tests where practical.
- Frontend has loading, empty, validation and error states.
- API and database documentation are updated.
- A manual demo path is recorded in the README/Postman collection.
- No secrets or real customer personal data are committed.

## 9. Testing strategy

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

## 10. Environment and operational requirements

Keep local secrets in ignored `.env` files and commit only examples. The backend example should document at least `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL`; the frontend example should document the API base URL. Use a long random JWT secret outside local development. Never commit Atlas credentials, tokens, passwords, uploaded customer data or production logs.

For deployment, configure the frontend origin explicitly in CORS and Socket.IO, use HTTPS, set production secrets in the hosting provider, restrict upload type/size, and use a MongoDB deployment that supports any transactions the implementation depends on. Add health/readiness checks and structured logs before production use.

### 10.1 Optional Containerized Execution (Docker Compose)

MarketPulse can optionally be executed as three containerized services (`frontend`, `backend`, `mongodb`) via `WEBSITE_2/compose.yaml` (see `docs/DOCKER_SETUP.md`). Docker acts strictly as an infrastructure wrapper: `frontend` runs the existing Vite server proxying `/api`, `/socket.io`, and `/uploads` to `http://backend:5000`, `backend` connects to `mongodb://mongodb:27017/marketpulse` with persistent `uploads_data`, and `mongodb` (`mongo:7`) persists data in `mongo_data`. All application layers, schemas, APIs, and business rules remain unchanged.

## 11. Known verification items / engineering risks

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

## 12. Delivery order

Recommended execution order:

1. Establish a reproducible local run and a test baseline.
2. Close authentication, role and ownership-scope gaps.
3. Verify the company/contact/lead workflow.
4. Harden visitor tracking and intent scoring.
5. Verify campaign targeting and campaign metrics.
6. Reconcile analytics with database fixtures and role scopes.
7. Verify tasks and persistent real-time notifications.
8. Complete end-to-end tests, docs, deployment configuration and demo walkthrough.
9. Add optional AI extensions only after the core application is stable.

This order follows the specification's dependency chain: accounts and users precede contacts/leads; activity records feed intent; intent informs campaigns and prioritization; tasks/notifications support sales execution; analytics summarizes the persisted business data.

---

**Specification alignment:** This plan preserves the MERN requirement, four specified user roles, nine MongoDB collections, seven lead stages, six visitor activity types/scoring rules, three intent classifications, campaign audience criteria, eight dashboard metrics, six charts, task/notification requirements, and the optional AI extension boundary from the project PDF.
