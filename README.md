# ClearLoop

Fixed-price, certified post-consumer recycled (PCR) resin supply contracts and
retailer-ready compliance documentation for Walmart-mandated private-label CPG
manufacturers. Hit 2025 sustainability thresholds without blowing your margin.

## What it does

- Fixed-price supply contracts with MOQ volume tiers (50K–500K lb tranches),
  automatic tranche assignment, and a signable contract PDF.
- Cost-delta calculator — landed PCR cost vs. virgin-resin spot plus projected
  per-SKU margin impact, with saved scenarios and an exportable business-case PDF.
- Compliance documents formatted for Walmart, Target and Costco supplier portals,
  each carrying a certification stamp; export to PDF.
- Quarterly recycled-content audit reports aggregated over contract activity,
  with period-over-period deltas and a retailer-reporting CSV export.

## Tech

- Backend: Node.js, Express, Prisma, PostgreSQL, pdfkit, node-cron
- Frontend: React, Vite, React Router, Framer Motion, Tailwind
- A single container serves the API and the built SPA.

## Run it

The entire stack runs with one command via Docker Compose.

  1. Copy the env file:  cp .env.example .env  (then edit the secrets)
  2. Build and start:    docker compose up --build
  3. Open:               http://localhost:4000

On first boot the app runs "prisma migrate deploy" (bootstrapping an initial
migration if none exists), seeds reference data (resin grades, MOQ tiers, virgin
spot prices), and starts the API plus SPA on port 4000.

## Health

  curl http://localhost:4000/api/health  ->  { "status": "ok", "db": "ok" }

## Local development

Backend:

  cd backend
  npm install
  cp .env.example .env        (set DATABASE_URL to a local Postgres)
  npx prisma migrate dev
  node prisma/seed.js
  npm run dev                 (serves on :4000)

Frontend (separate terminal):

  cd frontend
  npm install
  npm run dev                 (serves on :5173, proxies /api to :4000)

## Environment

- POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB — Postgres credentials (db, app)
- DATABASE_URL — Prisma connection string (built from the above in compose)
- JWT_SECRET — token signing secret; set a long random value
- JWT_EXPIRES_IN — token lifetime, e.g. 7d
- PORT — defaults to 4000

## Notes

ClearLoop handles contracting, pricing, compliance documentation and audit
reporting in this platform. Virgin-resin spot reference prices are indicative and
owner-maintained; the physical resin shipment is a coordinated offline operation
under the same contract. No spot sales.