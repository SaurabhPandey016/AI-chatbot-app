# CrimsonChat

CrimsonChat is a TypeScript monorepo for an AI chat application.

- `client/` — Next.js App Router frontend
- `server/` — Express, Socket.IO, and Prisma backend

Copy each `.env.example` to `.env` when configuring local services. The client
and server can be started independently with `npm run dev` from their folders.

The Gemini provider supports four model profiles: `fast` uses Gemini 3.5
Flash-Lite, `balanced` uses Gemini 4 Hydrogen, `advanced` uses Gemini 4 Neon,
and `reasoning` uses Gemini 4 Carbon. The paid-only profiles require matching
Google API access. Profile model IDs can be overridden in `server/.env`.

Configure `DATABASE_URL` with the Supabase pooled connection and `DIRECT_URL`
with the direct migration connection in `server/.env`. Apply schema changes
from `server/` with `npm run prisma:migrate`.

The server health endpoint is available at `GET /api/health`. It returns HTTP
200 with `database: "down"` when the database is unreachable, allowing the
client to distinguish database availability from server availability.
