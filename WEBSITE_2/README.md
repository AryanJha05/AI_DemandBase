# MarketPulse — AI-Powered B2B Sales & Marketing Intelligence Platform

Full-stack MERN application built from `PROJECT DOCUMENTATION.docx.pdf` (inspired by Demandbase — Account-Based Marketing and Go-to-Market Platform), centered on a Jewellery ERP software B2B sales workflow.

## Project planning & engineering docs
- [AGENTS.md](AGENTS.md) — AI coding agent rules and verification checklist for `WEBSITE_2`
- [Architecture](docs/ARCHITECTURE.md) — system architecture, data relationships, role boundaries and workflows
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) — current baseline, phased delivery, acceptance criteria and verification
- [Architectural Decisions (ADRs)](docs/decisions.md) — recorded technical decisions, alternatives, and trade-offs
- [Requirement Traceability Matrix](docs/TRACEABILITY.md) — requirement-to-implementation-to-test mapping
- [Task Specifications](docs/tasks/) — modular task specs (`task-01` through `task-05`)
- [Docker Setup Guide](docs/DOCKER_SETUP.md) — Docker Compose topology, volumes, seeding, and troubleshooting
- [Database Design](docs/DATABASE_DESIGN.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)

## Technology Stack
- **Frontend:** React 18, Vite, React Router v6, Axios, Recharts, Socket.IO Client, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator, Helmet, express-rate-limit, Multer, Socket.IO
- **Database:** MongoDB (local or MongoDB Atlas)

## Directory Structure
```
WEBSITE_2/
├── backend/
│   ├── config/        # Environment & MongoDB connection
│   ├── controllers/   # Request handlers (Auth, Users, Companies, Contacts, Leads, Activities, Campaigns, Tasks, Notifications, Analytics, AI)
│   ├── middleware/    # JWT protect, RBAC authorize, ObjectId validation, error handling
│   ├── models/        # 9 Mongoose schemas (Users, Companies, Contacts, Leads, Activities, Campaigns, CampaignAccounts, Tasks, Notifications)
│   ├── routes/        # RESTful API route definitions
│   ├── services/      # Intent scoring engine, Socket.IO notifications, campaign matcher, AI extensions
│   ├── tests/         # Node test runner + Supertest integration suite
│   ├── utils/         # ApiError, asyncHandler, domain constants
│   ├── app.js         # Express app configuration
│   ├── server.js      # HTTP + Socket.IO entrypoint
│   └── seed.js        # Database seed script
├── frontend/
│   └── src/
│       ├── api/       # Axios client with JWT interceptor
│       ├── components/# ProtectedRoute, AppLayout, Modal, IntentBadge, Pagination, StateBlocks
│       ├── context/   # AuthContext, NotificationContext (Socket.IO)
│       ├── pages/     # Application pages + Module 4 Demo Jewellery ERP Website (/demo-site)
│       └── styles/    # Responsive B2B SaaS CSS design system
├── docs/              # Architecture, implementation, database and API documentation
└── postman/           # MarketPulse.postman_collection.json
```

## Running MarketPulse with Docker Compose

Run the full MERN stack (`frontend`, `backend`, `mongodb`) from `WEBSITE_2/` without launching separate terminals or a host MongoDB instance. See [docs/DOCKER_SETUP.md](docs/DOCKER_SETUP.md) for full details.

### Docker Prerequisites
- Docker Engine (`docker --version`)
- Docker Compose v2 (`docker compose version`)

### 1. Environment Setup
```bash
cd WEBSITE_2
cp .env.example .env
```
Generate a secure `JWT_SECRET` and set it in `WEBSITE_2/.env`:
```bash
openssl rand -hex 32
```

### 2. Build & Start
```bash
docker compose build
docker compose up -d
# Or build and start in one command:
docker compose up --build -d
```

### 3. Initialize Demo Data (Fresh / Disposable Database Only)
`backend/seed.js` clears existing records before seeding, so run it manually only on a fresh database:
```bash
docker compose exec backend npm run seed
```

### 4. Application URLs
- **MarketPulse:** `http://localhost:5173`
- **SwarnaERP Demo Website:** `http://localhost:5173/demo-site`
- **Backend Health:** `http://localhost:5000/api/health`

### 5. Status, Logs, Restart & Shutdown
```bash
docker compose ps         # Check container status & health
docker compose logs -f    # Follow container logs
docker compose restart    # Restart all services
docker compose down       # Stop containers (preserves volumes)
```

### 6. Persistent Data & Troubleshooting
- Database records (`mongo_data`) and uploaded company logos (`uploads_data`) persist across `docker compose restart` and `docker compose down`. Docker MongoDB uses its own isolated volume separate from any host MongoDB installation. **Avoid `docker compose down -v`**, which permanently deletes persistent volumes.
- If ports `5000` or `5173` fail to bind, stop any manual local `npm run dev` servers first.
- If the backend exits immediately with `JWT_SECRET environment variable is required`, verify `WEBSITE_2/.env` exists and sets `JWT_SECRET`.

## Quick Start (Manual Local Development)

### 1. Prerequisites
- Node.js `>= 18`
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or MongoDB Atlas URI)

### 2. Configure Environment Variables
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `JWT_SECRET` and `MONGODB_URI` in `backend/.env` before running in production.

### 3. Install Dependencies & Seed MongoDB
```bash
cd backend && npm install && npm run seed
cd ../frontend && npm install
```

### 4. Run Backend & Frontend
Terminal 1 (Backend API + Socket.IO on port `5000`):
```bash
cd backend && npm run dev
```
Terminal 2 (React Frontend on port `5173`):
```bash
cd frontend && npm run dev
```
Open `http://localhost:5173` (or visit `http://localhost:5173/demo-site` for the Module 4 SwarnaERP Demo Website).

### Seeded Evaluation Accounts (local evaluation only)
The seed script creates demo accounts with the development password `Password@123`:
- **Admin:** `admin@marketpulse.dev`
- **Sales Manager:** `salesmanager@marketpulse.dev`
- **Sales Representative:** `salesrep@marketpulse.dev`
- **Marketing Manager:** `marketing@marketpulse.dev`

Do not use seeded credentials in production. Change/remove demo accounts and use unique credentials before any public deployment.

## Automated Tests
```bash
cd backend && npm test
cd ../frontend && npm run build
```
