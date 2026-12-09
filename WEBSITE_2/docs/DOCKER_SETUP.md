# MarketPulse Docker & Docker Compose Setup Guide

## 1. Purpose of Docker Integration
Docker Compose packages the existing MarketPulse MERN stack (`frontend`, `backend`, `mongodb`) into a single reproducible local execution layer so developers can start, stop, inspect, and rebuild the entire platform without managing three separate host terminals or a host-level MongoDB service.

Docker does **not** alter the existing MERN application architecture, Mongoose schemas, REST APIs, Socket.IO gateway, or React UI.

## 2. Infrastructure Topology

```text
User Browser
     |
localhost:5173
     |
Docker Compose Network (marketpulse_net)
     |
     +-- Frontend Container (React + Vite, port 5173)
     |       |
     |       | REST API (/api) / Socket.IO (/socket.io) / Uploads (/uploads)
     |       |
     +-- Backend Container (Node.js + Express + Socket.IO, port 5000)
     |       |
     |       | Mongoose (mongodb://mongodb:27017/marketpulse)
     |       |
     +-- MongoDB Container (mongo:7, internal port 27017)
             |
             +-- Persistent Named Volume (mongo_data -> /data/db)
```

## 3. Container Responsibilities & Dockerfiles

- **`mongodb` (`mongo:7`)**: Runs the `marketpulse` MongoDB database on internal port `27017` (not published to host ports, preventing collisions with any local host MongoDB instance). Persists database files in `mongo_data:/data/db`.
- **`backend` ([`backend/Dockerfile`](../backend/Dockerfile))**:
  - Uses `node:22-alpine`.
  - Copies `package.json` and `package-lock.json` first and installs production dependencies with `npm ci --omit=dev`.
  - Pre-creates `/app/uploads` with `node:node` ownership and runs as non-root `USER node`.
  - Exposes port `5000` and runs `npm start` (`node server.js`).
- **`frontend` ([`frontend/Dockerfile`](../frontend/Dockerfile))**:
  - Uses `node:22-alpine`.
  - Installs dependencies with `npm ci` using `package-lock.json`.
  - Runs as non-root `USER node`, exposes port `5173`, and launches Vite with `npm run dev -- --host 0.0.0.0`.

## 4. Docker Compose Configuration, Networking & Ports

Defined in [`compose.yaml`](../compose.yaml) with Compose project name `marketpulse`:
- **Network:** Bridge network `marketpulse_net` enables internal DNS resolution (`mongodb`, `backend`).
- **Port Mappings (Loopback Bound):**
  - `127.0.0.1:5173:5173` &rarr; React + Vite UI
  - `127.0.0.1:5000:5000` &rarr; Express REST API &amp; Socket.IO (direct health/API access)
  - `mongodb` port `27017` remains internal to `marketpulse_net`.
- **Health Checks & Startup Dependencies:**
  - `mongodb` health check runs `mongosh --quiet --eval "db.adminCommand('ping').ok" localhost:27017/marketpulse`.
  - `backend` waits for `mongodb` (`condition: service_healthy`), and checks readiness via `GET http://127.0.0.1:5000/api/health`.
  - `frontend` waits for `backend` (`condition: service_healthy`).

## 5. Environment Variables

Root Docker template: [`.env.example`](../.env.example). Before first run (if `.env` does not already exist):

```bash
cd WEBSITE_2
cp .env.example .env
```

Generate a strong `JWT_SECRET` using:

```bash
openssl rand -hex 32
```

Variables injected into containers:
- `JWT_SECRET` (required — `backend/config/env.js` exits with a clear error if missing/empty)
- `JWT_EXPIRES_IN` (default `7d`)
- `GEMINI_API_KEY`, `OPENAI_API_KEY` (optional — Section 12 AI features fall back cleanly to deterministic DB-grounded logic when empty)
- `MONGODB_URI=mongodb://mongodb:27017/marketpulse` (internal container connection)
- `BACKEND_URL=http://backend:5000`, `VITE_API_URL=/api`, `VITE_SOCKET_URL=""` (Vite proxy & browser routing)

`.env` files are excluded from Docker images via `.dockerignore` and ignored by `.gitignore`.

## 6. Vite Proxy & Socket.IO Support

[`frontend/vite.config.js`](../frontend/vite.config.js) resolves `BACKEND_URL` from `process.env.BACKEND_URL || "http://127.0.0.1:5000"` and proxies `/api`, `/socket.io` (`ws: true`), and `/uploads` to the backend container. Because `VITE_API_URL=/api` and `VITE_SOCKET_URL=""`, the browser communicates strictly with `http://localhost:5173` and never attempts to resolve Docker-only hostnames (`backend`, `mongodb`).

## 7. Persistent Volumes & File Uploads

- **`mongo_data` (`/data/db`)**: Separate from any local host MongoDB data directory. Survives container restarts and `docker compose down`.
- **`uploads_data` (`/app/uploads`)**: Persists uploaded company logos (`POST /api/companies/:id/logo`) and serves them via `/uploads/...`.

> **Data-Loss Warning:** Never run `docker compose down -v` unless you intentionally want to permanently erase `mongo_data` and `uploads_data`.

## 8. Database Seeding (Manual Initialization Only)

`backend/seed.js` **deletes all existing documents** in MarketPulse collections before inserting sample accounts and Jewellery ERP records. Therefore, seeding is **not** executed automatically on container startup.

Run once on a fresh or disposable database after the containers are healthy:

```bash
docker compose exec backend npm run seed
```

## 9. Common Docker Commands

```bash
# Build images
docker compose build

# Start all services in background
docker compose up -d

# Rebuild and start
docker compose up --build -d

# Check container status and health
docker compose ps

# Stream logs
docker compose logs -f

# Restart containers
docker compose restart

# Stop containers (preserves volumes)
docker compose down
```

## 10. Troubleshooting & Local Development Limitations

- **`JWT_SECRET environment variable is required`:** Ensure `WEBSITE_2/.env` exists and defines a non-empty `JWT_SECRET`.
- **Port `5000` or `5173` already in use:** Stop any manually running `npm run dev` Express or Vite processes before running `docker compose up`.
- **Local Development Limitations:** The `frontend` container runs the Vite development server (`npm run dev -- --host 0.0.0.0`) rather than a compiled Nginx production static server, matching local development and demo workflows. Because source files are baked into the image at build time (without bind mounts), run `docker compose up --build -d` after modifying source code.
