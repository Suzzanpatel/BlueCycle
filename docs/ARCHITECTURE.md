# Architecture

## Overview

BlueCycle is a **monorepo** managed with **npm workspaces**. It holds three kinds of package:

| Folder | Kind | Technology |
| --- | --- | --- |
| `apps/*` | Browser apps, one per audience | React 18, Vite 5, Recharts (charts), React-Leaflet (map) |
| `services/*` | HTTP APIs, one per app | Node.js 20+, Express 4, Mongoose 8, bcrypt, multer |
| `packages/*` | Shared libraries | Plain ES modules |

Each app talks to **exactly one** API over JSON/HTTP. Each API owns **one** MongoDB database. The only exception is `admin-api`, which reads and edits data owned by other services.

```
 Browser                          Node.js                        MongoDB
 ───────                          ───────                        ───────
 apps/landing    ──HTTP──▶  services/landing-api    ──▶  ocean_landing
 apps/auth       ──HTTP──▶  services/auth-api       ──▶  ocean_platform ◀─────────┐
 apps/corporate  ──HTTP──▶  services/corporate-api  ──▶  ocean_corporate_dashboard │
 apps/ngo        ──HTTP──▶  services/ngo-api        ──▶  ocean_ngo_portal ◀───────┤
 apps/government ──HTTP──▶  services/government-api ──▶  ocean_government_portal   │
 apps/citizen    ──HTTP──▶  services/citizen-api    ──▶  ocean_citizen_dashboard ◀┤
 apps/admin      ──HTTP──▶  services/admin-api      ──▶  ocean_admin_panel        │
                                     └──────────── also connects to ──────────────┘
```

## User journey

1. A visitor lands on **apps/landing** and clicks *Signup* or *Login*. Both open **apps/auth** (`#signup` opens the signup tab).
2. **Signup** posts to `auth-api` → `POST /api/auth/signup`. The password is hashed with bcrypt (12 rounds) and the user is stored with a role: Corporate, NGO, Citizen or Government.
3. **Login** posts to `POST /api/auth/login`. On success the auth app reads `user.role` and redirects the browser to that role's dashboard URL (configured with `VITE_*_URL`).
4. The dashboard loads its data from its own API.
5. **Logout** in any dashboard returns to the login page.

> Login doesn't yet issue a token, and the dashboard APIs don't check identity. See [SECURITY.md](SECURITY.md).

## Data ownership

| Service | Collections it owns | Notes |
| --- | --- | --- |
| auth-api | `users` | `password` is a bcrypt hash and is never returned (`select: false`). `status` = `active` / `inactive`. |
| landing-api | `contactmessages` | Messages from the landing-page contact form. |
| corporate-api | `corporateusers`, `plasticentries`, `reports`, `projects`, `fundings` | `fundings` stores pledges made with *Fund Project*. |
| ngo-api | `ngousers`, `projects`, `volunteers` | `projects.plasticCollectedKg` is updated by the NGO in *Manage Projects*. |
| government-api | `governmentusers`, `pollutionreports`, `corporatecompliances`, `reports` | Pollution reports have coordinates for the map. |
| citizen-api | `citizenusers`, `pollutionreports`, `cleanupevents`, `eventparticipations`, `achievements` | Photos are saved to `services/citizen-api/uploads/` and served at `/uploads/<file>`. |
| admin-api | `platformstats` | Demo monthly trends, used only until real data exists. |

**What admin-api reads from other services:**

| Database | Collection | Admin can |
| --- | --- | --- |
| `ocean_platform` (auth) | `users` | list, change role/status, delete |
| `ocean_ngo_portal` (NGO) | `projects` | list, change status/location, delete |
| `ocean_citizen_dashboard` (citizen) | `pollutionreports` | count and chart by month |

These schemas are declared in `services/admin-api/src/models/external.js` with `strict: false`, so fields the admin panel doesn't know about are left untouched.

### Profiles are singletons

Each dashboard's *Profile* page edits the **first** document in its profile collection (`corporateusers`, `ngousers`, `governmentusers`, `citizenusers`), creating a default one if none exists. The profile isn't linked to the logged-in user yet. Linking it is part of the authentication work in [SECURITY.md](SECURITY.md).

## How the main numbers are calculated

| Dashboard | Figure | Calculation |
| --- | --- | --- |
| Corporate | Total Plastic Used | Sum of `plasticentries.quantityKg` |
| Corporate | Plastic Reduced | Sum of `reports.plasticReducedKg` |
| Corporate | Cleanup Contributions (USD) | Sum of `fundings.amountUsd` |
| Corporate | ESG Score | Average of `reports.esgScore`, or "—" when there are no reports |
| NGO | Plastic Collected | Sum of `projects.plasticCollectedKg` |
| NGO | Funded Projects | Projects with `funded: true` |
| Government | Pollution Hotspots | Reports with severity High or Critical |
| Government | Reports Needing Action | Reports with severity Moderate, High or Critical |
| Government | Compliance Rate | Compliant ÷ all companies × 100 |
| Citizen | Plastic Contributed | Sum of `contributionKg` of joined events |
| Citizen | Badges | Achievements whose `metric` (`reports`, `events` or `plasticKg`) has reached `threshold` |
| Admin | Plastic Collected | Sum of NGO `projects.plasticCollectedKg` (goal shown alongside) |
| Admin | User growth | Real sign-ups per month; demo `platformstats` until there are any |

Monthly charts group by **year and month** (`YYYY-MM`), so the same month in different years isn't merged.

## Shared packages

### `@bluecycle/server-core`

Used by every service. It removes the bootstrap code that used to be copied into all seven `server.js` files.

| Export | Purpose |
| --- | --- |
| `createApp({ serviceName, defaultOrigins })` | Loads `.env`, creates the Express app with CORS (from `CLIENT_URL`), JSON parsing and `GET /api/health`. |
| `startService(app, { serviceName, defaultPort, seed })` | Adds the 404 and error handlers, connects to MongoDB, runs `seed()` (unless `SEED_DATA=false`), listens, and handles shutdown. |
| `asyncHandler(fn)` | Sends errors from async route handlers to the error handler (Express 4 doesn't do this on its own). |
| `validateObjectId(param)` | Middleware that returns 400 for a malformed `:id` instead of a 500 CastError. |
| `pick(obj, keys)` | Keeps only allowed fields from a request body, so clients can't write arbitrary fields. |
| `groupByMonth(items, dateOf, valueOf)` | Sums or counts items per `YYYY-MM`, sorted by date. |
| `errorHandler` | Turns errors into JSON: validation → 400, bad id → 400, duplicate key → 409, upload error → 400, malformed JSON → 400, CORS → 403, anything else → 500. |
| `HttpError` | Throw `new HttpError(404, "…")` from a controller to return that status. |

### `@bluecycle/web-core`

Used by the auth app and the five dashboards.

| Export | Purpose |
| --- | --- |
| `createApiClient(baseUrl, headers?)` | Returns `api(path, { method, body })`. Sends JSON (or `FormData` as-is), throws an `Error` with the server's message on failure, and explains which server couldn't be reached. |
| `useApi(loader, deps?)` | React hook returning `{ data, error, loading, reload }`. |
| `logout(authUrl)` | Sends the browser to the login page. |

Each dashboard has a `LoadState` component that shows *Loading…* or the error with a **Retry** button. Before this change, a failed request left the page on "Loading…" forever.

## Request lifecycle inside a service

```
request
  → cors()                    reject origins not in CLIENT_URL (403)
  → express.json()            parse body (malformed → 400)
  → router                    e.g. PUT /api/ngo/projects/:id
      → validateObjectId      malformed id → 400
      → asyncHandler(controller)
            pick() allowed fields → Mongoose (runValidators) → res.json()
  → 404 handler               no route matched
  → errorHandler              any thrown or rejected error → JSON response
```
