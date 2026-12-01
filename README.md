# Task Tracker

A small full-stack app to create tasks, track their status and filter them.

- **Frontend:** Next.js (App Router), React, Tailwind CSS, shadcn/ui — `frontend/`
- **Backend:** Node.js, Express, PostgreSQL, Drizzle ORM — `backend/`

## Run with Docker (recommended)

Requires Docker only.

```bash
docker compose up --build
```

- App: http://localhost:3000
- API: http://localhost:4000/api/health

Database migrations run automatically when the backend starts. Data is kept in a Docker volume (`docker compose down -v` deletes it).

To change ports or database credentials, copy `.env.example` to `.env` and edit it. For example, set `POSTGRES_PORT=5433` if port 5432 is already in use.

## Run locally (for development)

Requires Node.js 22+ and Docker (for PostgreSQL).

```bash
# 1. Start PostgreSQL
docker compose up -d db

# 2. Backend: http://localhost:4000
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run dev

# 3. Frontend: http://localhost:3000 (in a second terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Scripts

| Backend | |
| --- | --- |
| `npm run dev` | Start with auto-reload |
| `npm start` | Start |
| `npm test` | Run API tests (needs the database running) |
| `npm run lint` | Lint |
| `npm run db:generate` | Create a migration after changing `src/db/schema` |
| `npm run db:migrate` | Apply migrations |

| Frontend | |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | Lint |

## API

Base URL: `http://localhost:4000/api`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/tasks?status=TODO` | List tasks, newest first. `status` is optional: `TODO`, `IN_PROGRESS`, `DONE` |
| `POST` | `/tasks` | Create a task: `{ title, description?, priority?, status? }` |
| `PATCH` | `/tasks/:id` | Update status: `{ status }` |
| `DELETE` | `/tasks/:id` | Delete a task |
| `GET` | `/health` | API and database health |

Every response has the same shape:

```jsonc
{ "success": true, "message": "Task created successfully", "data": { ... } }
{ "success": false, "message": "Title is required", "errors": { "title": ["Title is required"] } }
```

Status codes: `200`/`201` success, `400` validation error, `404` task or route not found, `500` unexpected error (details are logged, never sent to the client).

### Task

| Field | Type | Rules |
| --- | --- | --- |
| `id` | integer | Generated |
| `title` | varchar(100) | Required, not blank, max 100 characters |
| `description` | text | Optional |
| `status` | enum | `TODO` (default), `IN_PROGRESS`, `DONE` |
| `priority` | enum | `LOW`, `MEDIUM` (default), `HIGH` |
| `createdAt` | timestamptz | Defaults to now |

The schema is defined in `backend/src/db/schema/tasks.js`. The SQL migration generated from it lives in `backend/src/db/migrations`.

## Project structure

```
backend/src/
  app.js, server.js       Express app / startup and graceful shutdown
  config/                 Environment validation, database connection
  routes/ → controllers/ → services/ → db/
  validations/            Request schemas (zod)
  middlewares/            404 and error handler
  utils/                  ApiError, ApiResponse, validate
backend/test/             API tests (node:test, real database)

frontend/src/
  app/tasks/              Tasks page
  components/tasks/       Task board, task card, create dialog
  components/ui/          shadcn/ui components
  services/               API client and task API calls
  lib/                    Labels and helpers
```

## Tests

`backend/test/tasks.test.js` runs against the real Express app and PostgreSQL. It covers:

1. Creating a task without a title, or with a title over 100 characters, returns `400` with a validation error, and nothing is saved.
2. `PATCH /tasks/:id` returns the updated task, and the new status is persisted in the database.

Tests apply migrations first and delete the rows they create.

```bash
docker compose up -d db
cd backend && npm test
```

## Authentication in production

Authentication is out of scope for this assignment. In production, I would add it like this:

- **Authentication:** add a `users` table with passwords hashed using argon2 or bcrypt. On login, create a server-side session (a `sessions` table or Redis) and send only a random session ID to the browser.
- **Secure cookies:** store the session ID in a cookie with `HttpOnly` (not readable by JavaScript), `Secure` (HTTPS only), `SameSite=Lax` and a limited lifetime. Rotate the session ID on login and delete the session on logout.
- **Protecting the task APIs:** add a `requireAuth` middleware in front of `/api/tasks`. It loads the session, attaches `req.user`, and returns `401` if there is no valid session.
- **Task ownership:** add a `user_id` foreign key to `tasks`. Every service query filters by `req.user.id`, so users only see and change their own tasks.
- **Authorization checks:** update and delete use `WHERE id = :id AND user_id = :userId`. A task owned by someone else then looks the same as a missing task (`404`), which avoids revealing that it exists. Roles such as admin would be checked in the same middleware or service layer.
- **CSRF protection:** cookie-based auth needs CSRF protection for requests that change data. `SameSite=Lax` cookies plus a strict CORS allow-list already block most cross-site requests. For full protection, add a CSRF token (synchronizer or double-submit) checked on `POST`/`PATCH`/`DELETE`.
- **Also:** rate-limit the login endpoint, and serve everything over HTTPS.
