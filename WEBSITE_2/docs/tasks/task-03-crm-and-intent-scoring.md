# Task 03: CRM Accounts, Demo ERP Tracking & Buying Intent Scoring

## Objective
Implement Company, Contact, and Lead management alongside the Module 4 Demonstration Jewellery ERP website and Module 5 Backend Buying Intent Scoring Engine.

## Requirements
1. Companies support CRUD, soft archive (`?archive=true`), debounced search, filters, sorting, server-side pagination, and validated logo upload (`Multer` MIME + extension check).
2. Contacts link to companies; Leads track 7 stages (`New` -> `Contacted` -> `Qualified` -> `Proposal` -> `Negotiation` -> `Converted`/`Lost`) with notes and follow-ups.
3. `sales_rep` ownership isolation is enforced across companies, contacts, leads, and activities.
4. Demonstration ERP Website (`/demo-site`) provides Homepage, Product, Pricing, About, Contact Enquiry Form, and Brochure download, emitting `POST /api/activities`.
5. Backend `intentScoringService.js` aggregates activities (`+5/+10/+20/+15/+30/+10`), normalizes to max `100`, classifies (`0-39` Low, `40-69` Medium, `70-100` High), and prevents duplicate double-counting via `idempotencyKey` and session-window deduplication.

## Technical Constraints
- Intent scoring must never be trusted from client inputs or modified directly via `PUT /api/companies/:id`.

## Expected Files
- `backend/controllers/companyController.js`, `contactController.js`, `leadController.js`, `activityController.js`
- `backend/services/intentScoringService.js`
- `frontend/src/pages/CompaniesPage.jsx`, `CompanyDetailsPage.jsx`, `ContactsPage.jsx`, `LeadsPage.jsx`, `DemoSitePage.jsx`

## Acceptance Criteria
- ABC Jewellery example (`5 + 10 + 20 + 15 + 30`) computes `80` (`High Intent`).
- Boundaries `39` -> `Low Intent`, `40` -> `Medium Intent`, `69` -> `Medium Intent`, `70` -> `High Intent`, and `>100` caps at `100`.
- Duplicate `idempotencyKey` or rapid same-session event returns `duplicatePrevented: true` without adding points.

## Out of Scope
- Commercial IP-to-company deanonymization.
