# Database setup

Requires PostgreSQL 14+.

1. Create the database: `CREATE DATABASE land_portal;`
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.
3. From `backend/`: `npm install`, `npx prisma generate`, `npx prisma migrate dev --name init`, `npm run seed`.
4. Verify with `npx prisma studio` or `psql`.

PostgreSQL is the only application data source. The frontend does not use localStorage for authentication or business data.
