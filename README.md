# AI DemandBase

Repository containing two educational web engineering projects by **Aryan Jha** ([@AryanJha05](https://github.com/AryanJha05)), maintained following the structured AI-assisted engineering workflow in [Working with AI Student Notes.pdf](Working%20with%20AI%20Student%20Notes.pdf).

## Repository Layout

| Directory / File | Purpose | Stack / Format |
|---|---|---|
| [AGENTS.md](AGENTS.md) | Repository-wide instructions and guardrails for AI coding agents | Markdown |
| [Working with AI Student Notes.pdf](Working%20with%20AI%20Student%20Notes.pdf) | Reference guide for context-engineered AI software development | PDF (22 pages) |
| [WEBSITE_1/](WEBSITE_1/) | *Foundations to Agents* — Interactive AI Learning Studio | HTML5, CSS3, Vanilla JS |
| [WEBSITE_2/](WEBSITE_2/) | *MarketPulse* — AI-Powered B2B Sales & Marketing Intelligence Platform | MERN (MongoDB, Express, React, Node, Socket.IO) |

## Workspaces

### 1. `WEBSITE_1/` — Foundations to Agents (AI Learning Studio)
A standalone static frontend learning studio covering AI fundamentals, prompt engineering, and AI coding-agent workflows based on `Working with AI Student Notes.pdf`. See [WEBSITE_1/README.md](WEBSITE_1/README.md) for details and preview steps.

### 2. `WEBSITE_2/` — MarketPulse (Full-Stack MERN Platform)
Full-stack implementation of the 27-page [MarketPulse specification](WEBSITE_2/PROJECT%20DOCUMENTATION.docx.pdf) featuring JWT + bcrypt authentication, 4-role RBAC, 9 MongoDB collections, Jewellery ERP demonstration website visitor tracking, backend buying intent scoring (`0–100`), ABM campaign targeting, MongoDB aggregation analytics, follow-up tasks, Socket.IO notifications, and optional AI extensions.

Key documentation in `WEBSITE_2/`:
- [WEBSITE_2/README.md](WEBSITE_2/README.md) — Setup, environment variables, local dev, and test commands
- [WEBSITE_2/AGENTS.md](WEBSITE_2/AGENTS.md) — MERN workspace coding & verification rules
- [WEBSITE_2/docs/ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md](WEBSITE_2/docs/ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md) — Architecture, role matrix, workflows, and verification plan
- [WEBSITE_2/docs/decisions.md](WEBSITE_2/docs/decisions.md) — Architectural Decision Records (ADRs)
- [WEBSITE_2/docs/DATABASE_DESIGN.md](WEBSITE_2/docs/DATABASE_DESIGN.md) & [WEBSITE_2/docs/API_DOCUMENTATION.md](WEBSITE_2/docs/API_DOCUMENTATION.md)
- [WEBSITE_2/docs/TRACEABILITY.md](WEBSITE_2/docs/TRACEABILITY.md) & `WEBSITE_2/docs/tasks/` — Requirement traceability & task specs

## Verification Commands (`WEBSITE_2`)
```bash
cd WEBSITE_2/backend && npm test
cd ../frontend && npm run build
```

## Notes : 
- [Open Here](https://saber-columnist-50d.notion.site/Interview-handbook-2-0-6ab94730f3c349799bc81a3a97c239f9)

## Author
**Aryan Jha** — GitHub: [@AryanJha05](https://github.com/AryanJha05)
