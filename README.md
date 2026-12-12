# TaskFlow

A small MERN task tracker: create, edit, filter, and track tasks through To do / In progress / Done.

## Features
- CRUD for tasks (title, description, status, priority, due date)
- Filter by status/priority, search by title
- Live status counts, overdue highlighting
- Server-side validation (Mongoose) + client-side checks, consistent JSON error responses

## Tech
MongoDB, Express.js, React (Vite), Node.js

## Architecture
```
server/src
  config/db.js            Mongo connection
  models/Task.js          schema + validation rules
  controllers/            request handlers
  routes/                 URL -> controller mapping
  middleware/             async wrapper, 404 + central error handler
client/src
  api.js                  all fetch calls in one place
  App.jsx                 state, loading, error handling
  components/             TaskForm, TaskItem, Filters
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/tasks?status=&priority=&q= | list/filter |
| GET | /api/tasks/stats | counts per status |
| GET | /api/tasks/:id | one task |
| POST | /api/tasks | create |
| PUT | /api/tasks/:id | update |
| DELETE | /api/tasks/:id | delete |

## Setup
Requires Node 18+ and a running MongoDB (local or Atlas).
```bash
cd server && cp .env.example .env && npm install && npm run dev
cd client && npm install && npm run dev
```
Open http://localhost:5173 (API on :5000, proxied by Vite).

## Manual test checklist
- Create task with 2-char title -> rejected (400, message shown)
- Create valid task -> appears in list, stats update
- Change status via dropdown; edit; delete
- GET /api/tasks/abc -> 400 invalid id; unknown valid id -> 404
- Stop MongoDB -> server exits with clear message on start

## Known limitations
- No authentication or per-user tasks
- No pagination
- No automated tests yet

## AI development experience (Code0)
_TODO: add 3-5 real entries: what you asked Code0, what it produced, what you verified yourself, outcome._
