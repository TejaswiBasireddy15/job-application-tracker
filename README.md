# Job Application Tracker (Portfolio Project)

A personal portfolio project: a full-stack app for tracking job applications — company, role, location, workplace type, status pipeline, salary range, applied date, and follow-up date — with search, filtering, follow-up reminders, and summary stats.

> **About this repo:** This is a personal portfolio project built to demonstrate full-stack development. Demo seed rows are clearly labeled as demo data. The store is in-memory so the project runs anywhere with zero external services; data resets when the server restarts.

## Features actually implemented

- Add applications with validation (required company/role, ISO dates, salary range sanity, known statuses)
- Status pipeline: `applied → screening → interview → offer`, plus `rejected` / `withdrawn`
- List applications newest-first, filter by status, search by company/role/location
- Follow-ups due: active applications whose follow-up date has arrived
- Stats: total, active count, and counts by status
- REST API + a small web UI (add form + table) served by the same process

## Tech stack

- TypeScript on Node.js 22+ (built-in type stripping — no build step, no dependencies)
- Node `http` server, REST/JSON API
- Vanilla HTML/CSS/JavaScript frontend
- Tests with the built-in Node test runner

## Run it

```bash
npm start        # http://localhost:3002
npm test         # run the test suite
```

No `npm install` is needed — there are no dependencies.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/applications?status=&q=` | List/filter/search applications |
| POST | `/api/applications` | Create an application (JSON body) |
| POST | `/api/applications/:id/status` | Update status: `{ "status": "interview" }` |
| DELETE | `/api/applications/:id` | Remove an application |
| GET | `/api/stats` | Total / active / by-status counts |
| GET | `/api/follow-ups?today=YYYY-MM-DD` | Follow-ups due on/before a date |

Example create payload:

```json
{
  "company": "Example Health Co",
  "role": "Software Engineer",
  "location": "Remote (US)",
  "workplace": "remote",
  "salaryMin": 120000,
  "salaryMax": 150000,
  "appliedOn": "2026-12-29",
  "followUpOn": "2027-01-05"
}
```

## Project structure

```
src/tracker.ts  Application model, validation, filtering, follow-ups, stats
src/server.ts   HTTP server (API + static frontend)
public/         Web UI
test/           Node test-runner tests for the tracker logic
```

## Possible extensions

- Persist data in PostgreSQL (e.g. via Spring Data JPA in a Java/Spring Boot version of the API)
- React + TypeScript frontend with a status board (kanban) view
- Email reminders for follow-up dates; deploy to AWS
