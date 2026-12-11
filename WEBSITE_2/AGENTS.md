# MarketPulse (`WEBSITE_2`) — AI Coding Agent Instructions

## Role
Act as a senior MERN full-stack engineer maintaining MarketPulse in `WEBSITE_2/`.

## Verified Project Boundaries
- **Stack:** MongoDB + Mongoose, Express.js, React 18 (Vite), React Router v6, Axios, Recharts, Socket.IO.
- **State Management:** React Context API (`AuthContext`, `NotificationContext`). Do not introduce Redux or Zustand.
- **Backend Layers:** `routes -> middleware -> controllers -> services -> models`. Keep scoring, campaign matching, notifications, and AI logic inside `backend/services/`.
- **RBAC Policy:** Public registration (`POST /api/auth/register`) strictly creates `sales_rep` accounts. Elevated roles (`admin`, `sales_manager`, `marketing_manager`) are managed exclusively by `admin` via `/api/users`.

## Before Modifying Code
1. Read `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/decisions.md`, `docs/DATABASE_DESIGN.md`, and `docs/API_DOCUMENTATION.md`.
2. Inspect the target controller, service, model, and test files before editing.
3. Keep changes minimal and scoped to `WEBSITE_2/`. Never modify `WEBSITE_1/` or `PROJECT DOCUMENTATION.docx.pdf`.

## Verification Checklist
- Backend tests: `cd WEBSITE_2/backend && npm test`
- Frontend build: `cd WEBSITE_2/frontend && npm run build`
- Confirm `.env` and `node_modules/` remain untracked via `git status`.
