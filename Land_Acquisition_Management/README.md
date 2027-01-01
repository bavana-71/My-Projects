# Land Portal — SIH2026 Full-Stack Prototype

A complete fictional SIH-style digital land acquisition workflow using React/Vite, Express, Prisma and PostgreSQL. PostgreSQL is the source of truth; authentication is backend-driven and roles are detected from the database account.

## Architecture

`React frontend → Express REST API → Prisma ORM → PostgreSQL`

## Features

- Six database-backed roles: Central Ministry, State Department, District Officer, Landowner, LARR Authority, Administrator
- JWT authentication in an HTTP-only cookie with bcrypt password hashes
- Backend role authorization and Zod validation
- Proposal creation/review/forward/return/reject
- Case assignment, survey and Leaflet parcel map
- Compensation offer and landowner accept/object flow
- LARR objection resolution
- Simulated payment, R&R and possession completion
- Persistent notifications, activity logs and case timeline
- Documents metadata registry
- Recharts dashboard analytics
- Seed data covering 7 users, 5 projects, 10 proposals, 10 cases, 20 notifications, 15 documents and 20+ activities

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm

## PostgreSQL setup

Create the database:

```sql
CREATE DATABASE land_portal;
```

Copy `backend/.env.example` to `backend/.env` and set the PostgreSQL connection string and JWT secret.

## Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

API: `http://localhost:5000/api` and health check: `http://localhost:5000/health`.

## Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

On macOS/Linux use `cp .env.example .env` instead of `copy`.

Frontend: `http://localhost:5173`.

## DEVELOPMENT ONLY — seeded accounts

The login screen intentionally does **not** display demo credentials or a role selector. These accounts are for local development only.

| Role | Email | Password |
|---|---|---|
| Central Ministry | central@example.com | LandPortal@2026 |
| State Department | state@example.com | LandPortal@2026 |
| District Officer | district@example.com | LandPortal@2026 |
| Landowner | landowner@example.com | LandPortal@2026 |
| Landowner 2 | landowner2@example.com | LandPortal@2026 |
| LARR Authority | larr@example.com | LandPortal@2026 |
| Administrator | admin@example.com | LandPortal@2026 |

## Workflow demonstration

1. Ministry signs in and creates a proposal.
2. Ministry forwards it to State.
3. State reviews and forwards it to District.
4. District receives and assigns the case, records survey coordinates and prepares compensation.
5. Landowner accepts or raises an objection.
6. If objected, LARR resolves/rejects the objection and the case returns to the compensation workflow.
7. District records simulated payment, completes R&R, then possession.
8. Case reaches `COMPLETED`; timeline, notifications and database records remain persisted after restart.

## API overview

Authentication: `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`

Resources: users, projects, proposals, cases, compensation, objections, payments, R&R, possession, documents, notifications, activity and role-specific dashboards. See `FULLSTACK_IMPLEMENTATION.md` for the complete endpoint contract.

## Team responsibilities

- `frontend/`: React UI, routing, reusable components and API integration
- `backend/`: Express REST API, authentication, authorization and workflow services
- `database/`: PostgreSQL setup and seed documentation

## Troubleshooting

- If Prisma cannot connect, confirm PostgreSQL is running and `DATABASE_URL` is correct.
- If the frontend cannot call the API, confirm the backend is on port 5000 and `frontend/.env` contains `VITE_API_URL=http://localhost:5000/api`.
- If seed data needs to be recreated, run `npx prisma migrate reset` and then `npm run seed` from `backend/`.

## Limitations

This is a development/demo prototype, not a production government system. Payments are simulated; documents are metadata records; there are no Aadhaar, banking, e-signature, land-registry or real government API integrations.
