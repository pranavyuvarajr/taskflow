# TaskFlow

A small MERN task tracker: create, edit, filter and track tasks through To do / In progress / Done.

## Features
- CRUD for tasks (title, description, status, priority, due date)
- Filter by status and priority, search by title
- Pagination on the API (default 10 per page, max 50)
- Live status counts and overdue highlighting
- Server-side validation (Mongoose) plus client-side checks, with consistent JSON error responses

## Technologies
MongoDB (Atlas), Express.js, React (Vite), Node.js

## Architecture
```
server/src
  config/db.js            MongoDB connection
  models/Task.js          schema and validation rules
  controllers/            request handlers
  routes/                 URL to controller mapping
  middleware/             async wrapper, 404 and central error handler
server/test               model validation tests
client/src
  api.js                  all fetch calls in one place
  App.jsx                 state, loading and error handling
  components/             TaskForm, TaskItem, Filters
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/tasks?status=&priority=&q=&page=&limit= | list, filter, paginate (default limit 10, max 50) |
| GET | /api/tasks/stats | counts per status |
| GET | /api/tasks/:id | one task |
| POST | /api/tasks | create |
| PUT | /api/tasks/:id | update |
| DELETE | /api/tasks/:id | delete |

## Setup and installation
Requires Node 18+ and a MongoDB database (local or Atlas).

1. Clone the repo and open it.
2. Backend:
```bash
cd server
cp .env.example .env
```
Edit `.env` and set `MONGO_URI` to your MongoDB connection string (include a database name such as `/taskflow`).
```bash
npm install
```
3. Frontend:
```bash
cd client
npm install
```

## Running the application
Use two terminals.
```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```
Open http://localhost:5173. The API runs on port 5000 and Vite proxies `/api` to it.

## Screenshots
![Task list](screenshots/list.png)
![Validation error](screenshots/validation-error.png)
![Filtered view](screenshots/filtered.png)

## Testing
- Automated: `cd server && npm test` runs 3 model validation tests (short title, invalid status, valid task).
- Manual API checks with curl:
  - `GET /api/health` returns `{"status":"ok"}`
  - `POST /api/tasks` with a 2-character title returns 400 "Title must be at least 3 characters"
  - `POST /api/tasks` with a valid body returns the created task
  - `GET /api/tasks/abc` returns 400 "Invalid task id"
  - `GET /api/tasks/stats` returns counts per status
  - `GET /api/tasks?page=-1&limit=abc` falls back to page 1, limit 10
  - `GET /api/tasks?limit=100000` is capped at 50

## Known limitations
- No authentication or per-user tasks
- The UI shows only the first page of results (no page controls yet)
- Tests cover model validation only, not the HTTP routes
- `npm audit` reports vulnerabilities in dependencies that I have not reviewed

## AI development experience (Code0)
Code0 requires the GitHub Copilot CLI to be installed and signed in. I committed Code0's output separately from my own fixes, so `git log` shows the difference.

### Task 1: Understanding the task controller
- Prompt: "Explain this file. Why must the /stats route come before /:id, and what does pick() protect against?"
- What it produced: Code0 read the project files and explained that Express matches routes in the order they are registered, so /stats has to come first or "stats" gets treated as a task id. It said pick() stops mass-assignment by keeping only title, description, status, priority and dueDate.
- What I verified myself: I moved the /stats route below /:id and ran curl on /api/tasks/stats. It returned {"message":"Invalid task id"}. After moving it back, the same request returned the status counts. For pick(), I sent a POST with extra fields ("role":"admin" and a fake _id of all zeros). The saved task had no role field and MongoDB generated its own _id, so the extra fields were ignored.
- Issues/changes: Code0's example about a "role" field was a bit overstated. Mongoose strict mode would drop unknown fields anyway, so pick() is an extra safety layer rather than the only protection. No code changes were needed.
- Outcome: I understand why /stats must be registered before /:id, and how pick() whitelists the fields a client is allowed to send.

### Task 2: Pagination for the task list
- Prompt: "Add page and limit query params to listTasks. Defaults: page 1, limit 10. Handle invalid values safely and return the total count along with the tasks"
- What it produced: Code0 added a positiveInteger() helper, used skip/limit with countDocuments, and changed the response to { tasks, total, page, limit }. It also changed App.jsx to read t.tasks so the UI keeps working.
- What I verified myself: I read the git diff, then tested with curl. page=1&limit=1 and page=2&limit=1 returned different tasks with total 3. page=-1&limit=abc fell back to page 1, limit 10 and did not crash. limit=100000 was accepted as-is, so there was no upper cap.
- Issues/changes: Code0 did not cap limit, so a client could request the whole collection in one call. I changed it to Math.min(..., 50) in a separate commit. After the fix, limit=100000 returned "limit":50. The UI has no page controls yet, so it only shows the first page.
- Outcome: Pagination works on the API with safe defaults and a max page size of 50. The frontend still loads correctly.

### Task 3: Validation tests for the Task model
- Prompt: "Write a test for the Task validation rules: a title that's too short, an invalid status, and a valid task. Tell me how to run it."
- What it produced: Code0 added server/test/taskModel.test.js with 3 tests using Node's built-in test runner and the model's validation, so no database is needed. It also added a "test" script to package.json.
- What I verified myself: I ran npm test and got 3 passing, 0 failing. Then I changed minlength from 3 to 1 in Task.js on purpose. The "rejects a title that is too short" test failed with "Missing expected rejection" while the other two still passed, so the test really depends on the schema rule. I reverted it and all 3 passed again.
- Issues/changes: The script used the glob test/**/*.test.js, which may not expand on older Node versions, so I changed it to "node --test" in a separate commit.
- Outcome: The validation rules are covered by fast tests that run without MongoDB.
