# MarketPulse Architectural Decision Records (ADRs)

Documented per `Working with AI Student Notes.pdf` (Part 3 & Part 10) to preserve technical decisions, reasoning, alternatives, and trade-offs.

---

## ADR-01: JWT-Based Stateless Authentication & Strict Public Registration Role
- **Decision:** Use signed JWT Bearer tokens (`jsonwebtoken`) with `bcryptjs` password hashing (`select: false` on `User.password`). Public registration (`POST /api/auth/register`) strictly assigns `sales_rep`.
- **Reason:** The React SPA and Express REST API communicate statelessly over JSON/HTTP and Socket.IO handshakes verify the same JWT against active user records in MongoDB. Restricting public registration prevents privilege escalation.
- **Alternatives Considered:** Express server-side cookie sessions (`express-session`) or allowing user-selected roles at registration.
- **Trade-offs:** JWT requires careful secret management (`JWT_SECRET`), expiration handling, and verifying `isActive` on user lookup, whereas server sessions require shared session storage for horizontal scaling.

## ADR-02: React Context API Instead of Redux
- **Decision:** Use React Context (`AuthContext` and `NotificationContext`) alongside page-level state and `Axios` (`src/api/client.js`).
- **Reason:** Global state is limited to the authenticated user session and real-time notification feed; domain data (companies, leads, campaigns, analytics) is fetched per route directly from MongoDB APIs.
- **Alternatives Considered:** Redux Toolkit or Zustand.
- **Trade-offs:** Context API avoids extra dependencies and boilerplate while remaining clean to extend if cross-page caching is later required.

## ADR-03: Normalized Mongoose Collections with ObjectId References
- **Decision:** Model the 9 documented collections (`Users`, `Companies`, `Contacts`, `Leads`, `Activities`, `Campaigns`, `CampaignAccounts`, `Tasks`, `Notifications`) as separate Mongoose models linked via `ObjectId` references, embedding only bounded Lead `notes`.
- **Reason:** Independent querying, pagination, filtering, and MongoDB aggregation pipelines across companies, leads, campaigns, and analytics require normalized collections rather than deeply nested documents.
- **Alternatives Considered:** Embedding contacts, leads, and activities inside `Company` documents.
- **Trade-offs:** Requires `.populate()` or `$lookup` for relational views, which is offset by explicit compound indexes and bounded document sizes.

## ADR-04: Backend MongoDB-Aggregated Intent Scoring & Idempotency Protection
- **Decision:** Calculate all buying intent scores (`+5/+10/+20/+15/+30/+10`, normalized max `100`) exclusively on the backend (`intentScoringService.js`) using a MongoDB `Activity.aggregate` pipeline, guarded by both an `idempotencyKey` sparse unique index and a 1-minute `(companyId, sessionId, eventType)` deduplication check.
- **Reason:** Prevents client-side score tampering, avoids loading unbounded raw activity arrays into Node memory, and protects against accidental double-counting on network retries or rapid clicks while allowing deliberate repeat visits in new sessions.
- **Alternatives Considered:** Incrementing `Company.intentScore` imperatively in memory or computing scores on the frontend.
- **Trade-offs:** Aggregation over `Activity` guarantees consistency with recorded events and supports easy score reconciliation.

## ADR-05: MongoDB-Persisted Notifications with Socket.IO Push Delivery
- **Decision:** Always persist `Notification` documents in MongoDB before emitting Socket.IO `notification:new` events to authenticated `user:<id>` rooms.
- **Reason:** Socket.IO is an ephemeral delivery channel; persisting records first guarantees users never miss alerts when offline or across page reloads.
- **Alternatives Considered:** Polling `/api/notifications` on a timer or emitting Socket.IO events without persistence.
- **Trade-offs:** Slightly more database writes per trigger, ensuring durability and historical auditability.

## ADR-06: Deterministic Database-Grounded AI Fallbacks + Optional Gemini API
- **Decision:** Implement Section 12 AI extensions (`aiService.js`) grounded in live MongoDB queries, calling Gemini (`gemini-2.5-flash`) when `GEMINI_API_KEY` is configured and returning a deterministic database-grounded synthesis (`mode: "deterministic-grounded"`) when no key is set.
- **Reason:** Keeps the core platform 100% functional offline/without paid API credentials while supporting real LLM enrichment when configured, without fabricating results.
- **Alternatives Considered:** Requiring a mandatory external LLM API key for app startup.
- **Trade-offs:** Deterministic summaries are concise and factual rather than conversational when `GEMINI_API_KEY` is unset.

## ADR-07: Docker Compose for Local Development and Unified Application Execution
- **Decision:** Add `WEBSITE_2/compose.yaml` with `backend/Dockerfile`, `frontend/Dockerfile`, `mongo:7`, internal bridge networking (`marketpulse_net`), and named volumes (`mongo_data`, `uploads_data`), using an env-configured Vite proxy (`BACKEND_URL`) with localhost fallback.
- **Reason:** Eliminates manual three-terminal startup (`frontend`, `backend`, `mongod`) for local development and evaluation while preserving manual execution compatibility.
- **Alternatives Considered:** Serving a built frontend behind Nginx, introducing Kubernetes manifests, or replacing Vite dev server inside containers.
- **Trade-offs:** Images bake in source code at build time (requiring `docker compose up --build` after code edits) and run Vite dev mode rather than a production static CDN/Nginx container; however, the logical MERN architecture, schemas, APIs, and UI remain 100% unchanged.
- **Impact on Existing Architecture:** Zero change to application architecture, database schemas, REST endpoints, Socket.IO workflows, or manual non-Docker development.
- **Local Development Limitations:** Requires Docker Engine + Compose v2 and free host ports `5173` and `5000`; `backend/seed.js` remains a manual initialization step (`docker compose exec backend npm run seed`) to prevent accidental data loss.
