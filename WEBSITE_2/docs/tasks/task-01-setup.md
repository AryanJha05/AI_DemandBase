# Task 01: Project Setup, Environment & MongoDB Schema Baseline

## Objective
Configure the MERN directory layout (`backend/`, `frontend/`, `docs/`, `postman/`), environment variable templates, `.gitignore`, and the 9 MongoDB Mongoose models.

## Requirements
1. Separate `backend/` and `frontend/` packages with lockfiles and `.env.example` templates.
2. Connect Mongoose to MongoDB (`MONGODB_URI`) with strict schema validation, timestamps, and indexes.
3. Define all 9 documented collections: `Users`, `Companies`, `Contacts`, `Leads`, `Activities`, `Campaigns`, `CampaignAccounts`, `Tasks`, `Notifications`.

## Technical Constraints
- Never commit `.env`, `node_modules/`, `dist/`, or credentials.
- Follow the documented folder layout in `PROJECT DOCUMENTATION.docx.pdf` Section 9.

## Expected Files
- `WEBSITE_2/.gitignore`, `WEBSITE_2/.env.example`, `WEBSITE_2/backend/.env.example`, `WEBSITE_2/frontend/.env.example`
- `WEBSITE_2/backend/config/db.js`, `WEBSITE_2/backend/config/env.js`
- `WEBSITE_2/backend/models/*.js` (9 schema files)

## Acceptance Criteria
- `seed.js` connects to MongoDB cleanly and populates all 9 collections (refusing `NODE_ENV=production` unless overridden).
- `npm run build` succeeds in `frontend/`.

## Out of Scope
- Deploying cloud Atlas clusters or external CI runners.
