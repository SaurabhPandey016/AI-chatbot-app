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
