# Task Tracker

A small full-stack app to create tasks, update their status, filter them by status and delete them.

- **Frontend:** Next.js (App Router), React, Tailwind CSS, shadcn/ui (`frontend/`)
- **Backend:** Node.js, Express, PostgreSQL, Drizzle ORM (`backend/`)

## Setup

### Option 1: Docker (recommended)

Requires Docker only.

```bash
cp .env.example .env
docker compose up --build
```

- App: http://localhost:3000
- API: http://localhost:4000/api/v1/health

The placeholder values in `.env.example` work for local use. Set your own `POSTGRES_PASSWORD` for anything shared. If a port is already in use, change `POSTGRES_PORT`, `BACKEND_PORT` or `FRONTEND_PORT` in `.env`.

Migrations run automatically when the backend starts. Data is kept in a Docker volume; `docker compose down -v` deletes it.

### Option 2: Run the apps locally (for development)

Requires Node.js 22+ and Docker (for PostgreSQL only).

```bash
# 1. Database
cp .env.example .env
docker compose up -d db

# 2. Backend (http://localhost:4000)
cd backend
cp .env.example .env        # DATABASE_URL must match the root .env
npm install
npm run db:migrate
npm run dev

# 3. Frontend (http://localhost:3000), in a second terminal
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### Environment variables

Each folder has an `.env.example` with placeholder values only. Real `.env` files are git-ignored.

| File | Used by | Variables |
| --- | --- | --- |
| `.env.example` | Docker Compose | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, host ports |
| `backend/.env.example` | Backend run locally | `DATABASE_URL`, `PORT`, `CORS_ORIGIN` (validated at startup) |
| `frontend/.env.example` | Frontend | `NEXT_PUBLIC_API_URL` (public, so never a secret) |

## Tests

```bash
docker compose up -d db     # tests need PostgreSQL
cd backend
npm test
```

`backend/test/tasks.test.js` uses Node's built-in test runner against the real Express app and database. No mocks:

1. **Invalid task creation:** a missing title, or a title over 100 characters, returns `400` with a validation message, and nothing is saved.
2. **Status update:** `PATCH /api/v1/tasks/:id` returns `200` with the updated task, and the new status is saved in the database.

The tests apply migrations first and delete the rows they create.

Lint and build checks: `npm run lint` in both apps, and `npm run build` in `frontend`.

## API

Base URL: `http://localhost:4000/api/v1`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/tasks?status=TODO` | List tasks, newest first. `status` is optional: `TODO`, `IN_PROGRESS`, `DONE` |
| `POST` | `/tasks` | Create a task: `{ title, description?, priority?, status? }` |
| `PATCH` | `/tasks/:id` | Update the status: `{ status }` |
| `DELETE` | `/tasks/:id` | Delete a task |
| `GET` | `/health` | API and database health |

Every response has the same shape:

```jsonc
{ "success": true, "statusCode": 201, "data": { ... }, "message": "Task created successfully" }
{ "success": false, "statusCode": 400, "message": "Title is required", "errors": { "title": ["Title is required"] } }
```

Status codes: `200`/`201` success, `400` validation error, `404` task or route not found, `500` unexpected error (logged on the server, never sent to the client).

### Task

| Field | Type | Rules |
| --- | --- | --- |
| `id` | integer | Generated |
| `title` | varchar(100) | Required, not blank, max 100 characters |
| `description` | text | Optional |
| `status` | enum | `TODO` (default), `IN_PROGRESS`, `DONE` |
| `priority` | enum | `LOW`, `MEDIUM` (default), `HIGH` |
| `createdAt` | timestamptz | Defaults to now |

## Project structure

```
backend/src/
  app.js, server.js       Express app / startup and graceful shutdown
  config/                 Environment validation, database connection
  routes/ → controllers/ → services/ → db/
  validations/            Request schemas (zod)
  middlewares/            404 and error handler
  utils/                  ApiError, ApiResponse, validate
backend/test/             API tests

frontend/src/
  app/tasks/              Tasks page
  components/tasks/       Task board, task card, create dialog
  components/ui/          shadcn/ui components
  services/               API client and task API calls
  lib/                    Labels, colors and helpers
```

## Technical decisions

- Backend split into routes, controllers and services. No extra layers.
- Requests are validated with zod. The database also enforces the rules (enums, `varchar(100)`, non-blank title).
- All responses use one JSON format; errors go through a single error handler.
- Drizzle migrations are committed and run automatically when the backend starts.
- Tests hit the real API and database instead of mocks.
- Frontend uses plain React state; API calls live in `services/`.

## Assumptions

- Single user, no authentication (out of scope).
- Only status can be updated after a task is created.
- Tasks are listed newest first, and deletes are permanent.

## Limitations

- No authentication or per-user tasks.
- No pagination, search or task editing.

## Improvements with more time

- Authentication and task ownership (see below).
- Edit tasks, pagination and search.
- Separate test database, frontend tests and a CI pipeline.

## Authentication in production

Authentication is out of scope for this assignment. In production, I would add it like this:

- **Authentication:** add a `users` table with passwords hashed using bcrypt. On login, create a server-side session (a `sessions` table or Redis) and send only a random session ID to the browser.
- **Secure cookies:** store the session ID in a cookie with `HttpOnly` (not readable by JavaScript), `Secure` (HTTPS only), `SameSite=Lax` and a limited lifetime. Rotate the session ID on login and delete the session on logout.
- **Protecting the task APIs:** add a `authorize` middleware in front of `/api/v1/tasks`. It loads the session, attaches `req.user`, and returns `401` if there is no valid session.
- **Task ownership:** add a `user_id` foreign key to `tasks`. Every service query filters by `req.user.id`, so users only see and change their own tasks.
- **Authorization checks:** update and delete use `WHERE id = :id AND user_id = :userId`. A task owned by someone else then looks the same as a missing task (`404`), which avoids revealing that it exists. Roles such as admin would be checked in the same middleware or service layer.
- **CSRF protection:** cookie-based auth needs CSRF protection for requests that change data. `SameSite=Lax` cookies plus a strict CORS allow-list already block most cross-site requests. For full protection, add a CSRF token (synchronizer or double-submit) checked on `POST`/`PATCH`/`DELETE`.
