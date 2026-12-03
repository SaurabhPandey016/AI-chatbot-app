# CrimsonChat

**A thoughtful AI chat app with real-time streamed answers, saved conversations, and personal settings.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio)](https://socket.io/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase)](https://supabase.com/)
[![Gemini](https://img.shields.io/badge/Google-Gemini-8E75B2?logo=googlegemini)](https://ai.google.dev/)

CrimsonChat is a TypeScript monorepo for an AI assistant. The Next.js client
connects to an Express API and Socket.IO server; Prisma stores conversation data
in PostgreSQL, and the server streams responses from Google's Gemini API.

## Screenshots

> Screenshot placeholders: add desktop and mobile captures here after the
> deployment walkthrough.

## Features

- Register and sign in with password hashing and an HTTP-only session cookie.
- Stream assistant responses in real time over Socket.IO, with stop generation
  and reconnect states.
- Render Markdown, GitHub Flavored Markdown, and syntax-highlighted code.
- Create, search, rename, delete, and revisit paginated conversation history.
- Personalize the assistant name and light, dark, or system theme.
- Rate assistant messages and optionally leave a comment.
- Check backend and database availability with a live status badge and
  free-hosting guidance.
- Use responsive layouts, loading states, empty states, and recoverable errors.

## Architecture

```text
+-------------------------------+
| Browser                       |
| Next.js client on Vercel      |
+---------------+---------------+
                | HTTPS REST + authenticated Socket.IO
                v
+-------------------------------+        +----------------------+
| Express API + Socket.IO       |--Prisma->| Supabase PostgreSQL  |
| Node.js service on Render     |        | pooled + direct URLs |
+---------------+---------------+        +----------------------+
                | Gemini SDK streaming requests
                v
+-------------------------------+
| Google Gemini API             |
+-------------------------------+
```

The client sends cookie-bearing REST requests and opens a credentialed
Socket.IO connection. The server validates requests, enforces ownership, and
uses Prisma for database access. Gemini credentials stay on the server.

## Tech stack

| Area | Technologies |
| --- | --- |
| Client | Next.js App Router, React, TypeScript, Tailwind CSS, shadcn-style UI primitives, Lucide |
| Chat UI | Socket.IO Client, React Markdown, remark-gfm, rehype-highlight, highlight.js |
| API | Node.js, Express, TypeScript, Socket.IO |
| Data | Prisma ORM, PostgreSQL on Supabase |
| AI | Google Gemini through the official `@google/genai` SDK |
| Validation and security | Zod, bcryptjs, JWT in HTTP-only cookies, Helmet, CORS, rate limits, Origin checks |
| Hosting | Vercel (client), Render (API), Supabase (database) |

## Project structure

```text
.
├── client/
│   └── src/
│       ├── app/                 # App Router pages and global styles
│       ├── components/          # Auth, chat, layout, status, and UI
│       ├── context/             # Auth, chat, theme, and service state
│       ├── hooks/               # Chat, socket, status, and UI hooks
│       ├── lib/                 # API client, socket client, shared helpers
│       └── types/               # Client API and Socket.IO contracts
├── server/
│   ├── prisma/
│   │   └── migrations/
│   └── src/
│       ├── config/              # Environment, database, CORS, constants
│       ├── controllers/         # HTTP request/response handlers
│       ├── middleware/          # Auth, validation, security, errors
│       ├── routes/              # API route declarations
│       ├── services/            # Business logic and AI provider
│       ├── sockets/             # Socket.IO authentication and chat events
│       ├── types/
│       ├── utils/
│       └── validators/          # Zod schemas
└── README.md
```

## Environment variables

Copy `client/.env.example` to `client/.env.local` and
`server/.env.example` to `server/.env`. Keep real keys and database credentials
out of source control. Values below are examples; replace placeholders with
your own configuration.

### Client

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Express API base URL, including `/api`. | `http://localhost:10000/api` |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server origin; do not append `/api`. | `http://localhost:10000` |
| `NEXT_PUBLIC_DEMO_VIDEO_URL` | Optional public demo video URL; leave empty to hide its button. | `https://example.com/crimsonchat-demo.mp4` |
| `NEXT_PUBLIC_LINKEDIN_URL` | Optional LinkedIn link; defaults to the author's profile. | `https://www.linkedin.com/in/saurabhpandey-/` |
| `NEXT_PUBLIC_GITHUB_URL` | Optional GitHub link; defaults to the author's profile. | `https://github.com/SaurabhPandey016` |
| `NEXT_PUBLIC_APP_NAME` | Optional app name used in the title and navigation. | `CrimsonChat` |

`NEXT_PUBLIC_*` values are included in browser code. Never put secrets in these
variables.

### Server

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | HTTP and Socket.IO listener port. | `10000` |
| `NODE_ENV` | Runtime environment. | `development` |
| `CLIENT_URL` | Exact client origin allowed by CORS and Origin checks. | `http://localhost:3000` |
| `DATABASE_URL` | Supabase pooled PostgreSQL URL used by the runtime. | `postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Direct PostgreSQL URL used for Prisma migrations. | `postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres` |
| `JWT_SECRET` | Random secret of at least 32 characters. | Generate with `openssl rand -base64 48` |
| `JWT_EXPIRES_IN` | JWT lifetime. | `7d` |
| `COOKIE_NAME` | Name of the HTTP-only auth cookie. | `crimsonchat_session` |
| `GEMINI_API_KEY` | Server-side Google AI Studio API key. | `your-ai-studio-key` |
| `GEMINI_MODEL` | Model ID selected by the active streaming provider. | `gemini-4-hydrogen` (sample; verify access) |
| `GEMINI_MODEL_FAST` | Fallback model attempted once if the primary model returns a transient server error before streaming starts. | `gemini-3.5-flash-lite` |
| `GEMINI_MODEL_ADVANCED` | Reserved model ID for a future advanced profile; not selected by the current chat route. | `gemini-4-neon` |
| `GEMINI_MODEL_REASONING` | Reserved model ID for a future reasoning profile; not selected by the current chat route. | `gemini-4-carbon` |
| `AI_HISTORY_LIMIT` | Maximum prior messages included with a chat request. | `20` |
| `CHAT_RATE_LIMIT_PER_MIN` | Per-user chat send limit in a rolling minute. | `20` |

The model IDs in the example environment file are configuration examples, not a
guarantee of availability. Set `GEMINI_MODEL` and `GEMINI_MODEL_FAST` to models
your Google AI Studio project can use. The fast model is attempted once only
when the primary model returns a transient server error before streaming starts.
The advanced and reasoning profile variables are reserved and are not currently
selected by the chat route.

### Getting credentials

#### Supabase PostgreSQL

1. Create a Supabase project and open **Project Settings → Database**.
2. Set `DATABASE_URL` to the pooled connection string (port `6543`). Use the
   transaction pooler URL and append
   `?pgbouncer=true&connection_limit=1` (or `&` if the URL already has query
   parameters).
3. Set `DIRECT_URL` to the direct connection string (port `5432`). Prisma uses
   this URL for migrations; the running app uses the pooled URL.
4. URL-encode special characters in the database password before placing it in
   either connection string.

For a local PostgreSQL database, the example file contains local connection
string templates. Replace them with Supabase URLs when using Supabase.

#### Gemini API key

Create an API key in [Google AI Studio](https://aistudio.google.com/apikey) and
set it as `GEMINI_API_KEY` in `server/.env`. Keep billing disabled to stay on
the free tier. Free-tier model access, rate limits, and quotas depend on
Google's current availability and your project; check AI Studio before choosing
`GEMINI_MODEL`. Do not expose the key in client variables or commit it.

#### JWT secret

Generate a strong value and set it as `JWT_SECRET` in `server/.env`:

```bash
openssl rand -base64 48
```

PowerShell alternative:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

## Local setup

Requirements: Node.js 20.9 or later, npm, a PostgreSQL database, and a Gemini
API key.

1. Clone the repository and install each app's dependencies:

   ```bash
   git clone https://github.com/SaurabhPandey016/AI-chatbot-app.git
   cd AI-chatbot-app
   npm --prefix client ci
   npm --prefix server ci
   ```

2. Copy the environment templates. In PowerShell:

   ```powershell
   Copy-Item client\.env.example client\.env.local
   Copy-Item server\.env.example server\.env
   ```

   On macOS/Linux, use `cp client/.env.example client/.env.local` and
   `cp server/.env.example server/.env`.

3. Configure the database URLs, Gemini key/model, and client URLs in the copied
   files. The example uses client `http://localhost:3000` and server
   `http://localhost:10000`.
4. Apply the Prisma migration from the repository root:

   ```bash
   npm --prefix server run prisma:migrate
   ```

5. Start the server and client in separate terminals:

   ```bash
   cd server
   npm run dev
   ```

   ```bash
   cd client
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000). Check
   [http://localhost:10000/api/health](http://localhost:10000/api/health) for
   server and database status.

Useful checks:

```bash
npm --prefix client run lint
npm --prefix client run typecheck
npm --prefix client run build
npm --prefix server run lint
npm --prefix server run typecheck
npm --prefix server run build
```

## HTTP API reference

Business HTTP endpoints are prefixed with `/api`. The service root `/` returns
API service information, and `/favicon.ico` is an empty response for browser
probes. Successful JSON responses use
`{ "success": true, "data": ... }`; errors use
`{ "success": false, "message": "...", "code": "..." }`. Protected endpoints
require the HTTP-only auth cookie. Conversation and message pagination limits
default to 20 and 50 respectively, with a maximum of 100.

| Method | Endpoint | Auth | Request |
| --- | --- | --- | --- |
| `GET` | `/` | No | Returns basic service information and the health-check path. |
| `GET` | `/favicon.ico` | No | Returns `204 No Content`; the API does not serve the web client's favicon. |
| `GET` | `/api/health` | No | Returns server status, database status, and timestamp. Always responds `200` when the server is available. |
| `POST` | `/api/auth/register` | No | JSON `{ "name", "email", "password" }`; name 2-50 characters, password at least 8 characters with a letter and a number. |
| `POST` | `/api/auth/login` | No | JSON `{ "email", "password" }`. |
| `POST` | `/api/auth/logout` | No | Clears the auth cookie. |
| `GET` | `/api/auth/me` | Yes | Returns the current user and settings. |
| `GET` | `/api/conversations` | Yes | Query: `q`, `cursor`, `limit`. Searches titles and message content. |
| `POST` | `/api/conversations` | Yes | Optional JSON `{ "title" }`; creates an empty conversation. |
| `GET` | `/api/conversations/:id/messages` | Yes | Query: `cursor`, `limit`; returns messages oldest-to-newest and feedback ratings. |
| `PATCH` | `/api/conversations/:id` | Yes | JSON `{ "title" }`; 1-80 characters. |
| `DELETE` | `/api/conversations/:id` | Yes | Deletes the conversation and its messages. |
| `GET` | `/api/settings` | Yes | Returns user settings. |
| `PATCH` | `/api/settings` | Yes | JSON `{ "chatbotName"?, "theme"? }`; theme is `LIGHT`, `DARK`, or `SYSTEM`. |
| `POST` | `/api/messages/:id/feedback` | Yes | JSON `{ "rating": "UP" \| "DOWN", "comment"? }`; comment up to 500 characters. |
| `DELETE` | `/api/messages/:id/feedback` | Yes | Removes the current user's feedback for an assistant message. |

## Socket.IO event reference

Socket.IO uses `NEXT_PUBLIC_SOCKET_URL` (the server origin, without `/api`).
Connections authenticate with the same HTTP-only cookie. Events are scoped to
the authenticated user's connected tabs.

| Direction | Event | Payload |
| --- | --- | --- |
| Client → server | `chat:send` | `{ conversationId?: string, content: string }`; trimmed content must contain 1-4,000 characters. |
| Client → server | `chat:stop` | `{ conversationId: string }` |
| Server → client | `chat:conversation_created` | `{ conversation: Conversation }` |
| Server → client | `chat:user_message` | `{ message: ChatMessage }` |
| Server → client | `chat:stream_start` | `{ conversationId: string, tempId: string }` |
| Server → client | `chat:token` | `{ conversationId: string, token: string }` |
| Server → client | `chat:stream_end` | `{ conversationId: string, message: ChatMessage \| null }` |
| Server → client | `chat:title_updated` | `{ conversationId: string, title: string }` |
| Server → client | `chat:error` | `{ conversationId?: string, code: string, message: string }` |

When `chat:send` omits `conversationId`, the server creates a conversation and
uses the first message as its title. `chat:stop` aborts generation; the server
may send the accumulated partial assistant message in `chat:stream_end`.

## Deployment (Step 15)

This repository has separate client and server apps; deploy them independently.

1. **Supabase:** provision PostgreSQL, configure the pooled `DATABASE_URL` and
   direct `DIRECT_URL`, then run `npm run prisma:deploy` from `server/`.
2. **Render:** create a Node web service with root directory `server/`, build
   command `npm run render:build`, and start command `npm start`. The build
   script explicitly installs development dependencies for TypeScript and
   Prisma generation, then prunes them before runtime. Configure all server
   environment variables in Render. Set `NODE_ENV=production` and `CLIENT_URL`
   to the exact deployed Vercel origin.
3. **Vercel:** import the repository with root directory `client/`. Set
   `NEXT_PUBLIC_API_URL` to the Render URL plus `/api`, and
   `NEXT_PUBLIC_SOCKET_URL` to the Render origin. Add the remaining optional
   public client values as needed.
4. **Verify:** open `/api/health`, confirm CORS and cookie authentication from
   the deployed client, and test Socket.IO chat streaming. Keep the Gemini key,
   JWT secret, and database credentials only in server-side environment
   settings.

For cross-domain cookies, the server uses `SameSite=None; Secure` in
production. Configure HTTPS on both hosts and keep the client origin in
`CLIENT_URL` exact.

## Demo availability

This project runs on free Render and Supabase plans, so the demo may need about
a minute to wake or the database may be paused. Use the demo video link shown
in the app, or [contact Saurabh on LinkedIn](https://www.linkedin.com/in/saurabhpandey-/)
for a live walkthrough.

## Troubleshooting

| Symptom | Things to check |
| --- | --- |
| Auth cookie is not set across domains | Use HTTPS in production; verify the cookie is `Secure` and `SameSite=None`, `CLIENT_URL` exactly matches the deployed client origin, CORS allows credentials, and client requests include credentials. Some browsers restrict third-party cookies; using a custom domain arrangement can help. |
| CORS errors | Set `CLIENT_URL` to the exact client origin (scheme and host, no path); set `NEXT_PUBLIC_API_URL` to the API URL including `/api`; redeploy after changing variables. |
| Gemini returns `429` | Check AI Studio free-tier quotas and model access, wait for the quota window to reset, and reduce request volume. Billing is not required for this setup; do not enable it just to bypass free-tier limits. |
| Gemini reports unavailable or misconfigured | Verify `GEMINI_API_KEY` is a Google AI Studio API key and `GEMINI_MODEL` is available to that key. The server logs provider status/code without logging the key. |
| Prisma migration fails with Supabase | Use the direct `DIRECT_URL` on port `5432` for migrations. Keep the pooled runtime `DATABASE_URL` on port `6543` with `pgbouncer=true&connection_limit=1`. |
| Socket.IO does not connect | Use the Render origin in `NEXT_PUBLIC_SOCKET_URL` without `/api`; verify HTTPS/CORS, Render logs, and the auth cookie. A sleeping free service may need time to wake. |
| Server exits during startup | Check the missing/invalid environment-variable message and confirm required values are set in `server/.env` or the hosting environment. |

## Author

**Saurabh Pandey** — Full Stack Developer

- [GitHub](https://github.com/SaurabhPandey016)
- [LinkedIn](https://www.linkedin.com/in/saurabhpandey-/)
