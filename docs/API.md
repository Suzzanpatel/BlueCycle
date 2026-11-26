# API reference

All APIs speak JSON. Unless noted, request bodies are `Content-Type: application/json`.

## Conventions

**Base URLs (local):**

| Service | Base URL |
| --- | --- |
| auth-api | `http://localhost:5000` |
| landing-api | `http://localhost:5001` |
| corporate-api | `http://localhost:5003` |
| ngo-api | `http://localhost:5004` |
| government-api | `http://localhost:5005` |
| citizen-api | `http://localhost:5006` |
| admin-api | `http://localhost:5007` |

**Health check (every service):** `GET /api/health`

```json
{ "ok": true, "service": "ngo-api", "database": "connected" }
```

**Errors** always look like this:

```json
{ "message": "Human-readable explanation." }
```

| Status | When |
| --- | --- |
| 400 | Missing or invalid fields, malformed id, malformed JSON, bad upload. Validation errors also include `details: [...]`. |
| 401 | Wrong email or password. |
| 403 | Origin not allowed (CORS), deactivated account, or missing admin header. |
| 404 | Unknown route or record. |
| 409 | Duplicate value (for example, an email that's already registered). |
| 500 | Unexpected server error. Outside production the response also includes `error`. |

Ids are MongoDB ObjectIds (24 hex characters). Dates are ISO-8601 strings.

---

## auth-api (port 5000)

### `POST /api/auth/signup`

Creates an account. The role must be one of `Corporate`, `NGO`, `Citizen`, `Government`. Admin accounts are created with `npm run create-admin`.

```json
{ "name": "Asha Rao", "email": "asha@example.com", "password": "at-least-8-chars", "role": "NGO" }
```

**201**

```json
{
  "message": "Signup successful.",
  "user": { "id": "665f…", "name": "Asha Rao", "email": "asha@example.com", "role": "NGO", "status": "active", "createdAt": "2026-11-26T10:00:00.000Z" }
}
```

Errors: 400 (missing fields, invalid email, password shorter than 8, invalid role), 409 (email already registered).

### `POST /api/auth/login`

```json
{ "email": "asha@example.com", "password": "at-least-8-chars" }
```

**200**: `{ "message": "Login successful.", "user": { …same shape as signup… } }`

Errors: 400 (missing fields), 401 (wrong credentials), 403 (account deactivated by an admin).

---

## landing-api (port 5001)

### `POST /api/contact`

```json
{ "name": "Jo", "email": "jo@example.com", "message": "We'd like to partner." }
```

**201**: `{ "message": "Contact message received.", "data": { "_id": "…", "name": "Jo", … } }`

---

## corporate-api (port 5003)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/corporate/dashboard` | Headline figures and chart data |
| GET | `/api/corporate/profile` | Company profile (created with defaults if missing) |
| PUT | `/api/corporate/profile` | Update the profile |
| POST | `/api/corporate/footprint` | Record plastic usage |
| GET | `/api/corporate/reports` | ESG reports (oldest first) and summary |
| GET | `/api/projects` | Cleanup projects available to fund, with `fundedUsd` |
| POST | `/api/projects/:id/fund` | Pledge money to a project |

**`GET /api/corporate/dashboard`**

```json
{
  "metrics": { "totalPlasticUsed": 10700, "plasticReduced": 21500, "cleanupContributions": 5000, "esgScore": 79.5 },
  "usageOverTime": [{ "month": "2026-01", "value": 4200 }],
  "usageByCategory": [{ "category": "PET", "value": 4200 }],
  "plasticDistribution": [{ "name": "PET", "value": 4200 }]
}
```

`esgScore` is `null` when there are no reports.

**`PUT /api/corporate/profile`**. All fields are required:

```json
{ "companyName": "BlueWave Industries", "email": "esg@bluewave.com", "industry": "Consumer Goods", "location": "San Francisco", "plasticReductionGoalKg": 35000 }
```

**`POST /api/corporate/footprint`**. `plasticType` is one of `PET`, `HDPE`, `LDPE`, `PP`, `PVC`, `Other`:

```json
{ "plasticType": "PET", "quantityKg": 120.5, "source": "Bottling line A", "date": "2026-05-01" }
```

**`GET /api/corporate/reports`**

```json
{
  "reports": [{ "_id": "…", "title": "Q1 ESG…", "period": "2026-Q1", "esgScore": 78, "plasticReducedKg": 9500, "downloadUrl": "…" }],
  "summary": { "totalReports": 2, "avgEsgScore": 79.5, "totalReduction": 21500 }
}
```

**`POST /api/projects/:id/fund`**

```json
{ "amountUsd": 2500 }
```

**201**: `{ "message": "Pledged $2500 to Lagos Lagoon Cleanup.", "funding": { … } }`. Errors: 400 (amount below 1 or malformed id), 404 (no such project).

---

## ngo-api (port 5004)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/ngo/dashboard` | Figures and chart data |
| GET | `/api/ngo/projects` | All projects (newest first) |
| POST | `/api/ngo/projects` | Create a project |
| PUT | `/api/ngo/projects/:id` | Update a project |
| DELETE | `/api/ngo/projects/:id` | Delete a project (its volunteers become unassigned) |
| GET | `/api/ngo/volunteers` | Volunteers with their project name |
| GET | `/api/ngo/profile` | NGO profile |
| PUT | `/api/ngo/profile` | Update the profile (`ngoName`, `email`, `phone`, `location`, `description`, all required) |

**`POST /api/ngo/projects`**. All fields are required. `status` is `planning`, `active` or `completed`. New projects start with `plasticCollectedKg: 0`.

```json
{
  "projectName": "Marina Beach Sweep",
  "description": "Weekend cleanup with local schools.",
  "location": "Chennai",
  "cleanupDate": "2026-12-14",
  "plasticRemovalGoalKg": 5000,
  "requiredVolunteers": 60,
  "status": "planning"
}
```

**`PUT /api/ngo/projects/:id`**. Send any subset of: `projectName`, `description`, `location`, `cleanupDate`, `plasticRemovalGoalKg`, `requiredVolunteers`, `status`, `funded`, `plasticCollectedKg`. Other fields are ignored.

**`GET /api/ngo/dashboard`**

```json
{
  "metrics": { "totalCleanupProjects": 3, "totalPlasticCollectedKg": 11800, "activeVolunteers": 2, "totalFundedProjects": 2 },
  "plasticCollectedOverTime": [{ "month": "2026-01", "kg": 7100 }],
  "projectsByLocation": [{ "location": "Kerala", "count": 1 }],
  "projectStatusBreakdown": [{ "name": "active", "value": 1 }]
}
```

---

## government-api (port 5005)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/government/dashboard` | Figures and chart data |
| GET | `/api/government/compliance` | Corporate compliance records (A→Z) |
| GET | `/api/government/pollution-map` | Hotspots with coordinates (newest first) |
| GET | `/api/government/reports` | Policy reports (newest first) |
| GET | `/api/government/profile` | Agency profile |
| PUT | `/api/government/profile` | Update the profile (`agencyName`, `email`, `department`, `location`, all required) |

**`GET /api/government/dashboard`**

```json
{
  "metrics": { "totalPollutionReports": 4, "pollutionHotspotsCount": 2, "corporateComplianceRate": 75, "reportsNeedingAction": 3 },
  "pollutionTrendsOverTime": [{ "month": "2026-01", "value": 82 }],
  "pollutionByRegion": [{ "region": "West Coast", "value": 82 }],
  "complianceBreakdown": [{ "name": "Compliant", "value": 3 }, { "name": "Non-Compliant", "value": 1 }]
}
```

**`GET /api/government/pollution-map`**

```json
{ "hotspots": [{ "_id": "…", "region": "Gulf Region", "locationName": "Mobile Bay", "latitude": 30.70, "longitude": -88.04, "severity": "Critical", "level": 93, "summary": "…", "reportedAt": "…" }] }
```

---

## citizen-api (port 5006)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/citizen/dashboard` | Figures, earned badges, chart data |
| POST | `/api/citizen/report` | Submit a pollution report, optionally with a photo (multipart) |
| GET | `/api/citizen/impact` | Impact summary and every achievement with `earned` |
| GET | `/api/citizen/profile` | Citizen profile |
| PUT | `/api/citizen/profile` | Update the profile (`name`, `email`, `phone`, `location` required; `profilePicture` optional URL) |
| GET | `/api/events` | Cleanup events (soonest first) with `joined` |
| POST | `/api/events/join/:eventId` | Join an event (201, or 200 if already joined) |
| GET | `/uploads/<file>` | Uploaded photos (static files) |

**`POST /api/citizen/report`** is `multipart/form-data`:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `description` | yes | |
| `location` | yes | |
| `severityLevel` | yes | `Low`, `Moderate`, `High` or `Critical` |
| `image` | no | Image files only, max 5 MB. Saved as `/uploads/<timestamp>-<random>.<ext>` |

**201**: `{ "message": "Report submitted", "report": { …, "imageUrl": "/uploads/1767…-123.jpg" } }`. If validation fails, the uploaded file is deleted.

**`GET /api/citizen/dashboard`**

```json
{
  "metrics": { "totalPollutionReportsSubmitted": 1, "cleanupEventsParticipated": 1, "totalPlasticContributedKg": 14, "achievementBadges": 2 },
  "badges": ["First Reporter", "Cleanup Starter"],
  "activityOverTime": [{ "month": "2026-11", "value": 1 }],
  "participationByEvent": [{ "event": "Pacific Beach Cleanup Sprint", "count": 1 }],
  "reportsBySeverity": [{ "name": "High", "value": 1 }]
}
```

**Achievements** have `metric` (`reports`, `events` or `plasticKg`) and `threshold`. A badge counts as earned when the citizen's total for that metric is at least the threshold.

---

## admin-api (port 5007)

Every request must include the header `x-admin-role: ADMIN`. Without it the response is **403**. This header is a placeholder, not real security. See [SECURITY.md](SECURITY.md).

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Platform-wide figures and charts |
| GET | `/api/admin/users` | All registered users (from auth-api's database; no passwords) |
| PUT | `/api/admin/users/:id` | Change `role` (any of the 5 roles) and/or `status` (`active` / `inactive`) |
| DELETE | `/api/admin/users/:id` | Delete a user |
| GET | `/api/admin/projects` | All NGO projects (from ngo-api's database) |
| PUT | `/api/admin/projects/:id` | Change `status` and/or `location` |
| DELETE | `/api/admin/projects/:id` | Delete a project |
| GET | `/api/admin/reports` | Report summary and trends |

**`GET /api/admin/dashboard`**

```json
{
  "metrics": {
    "totalUsersCount": 12, "totalCorporates": 3, "totalNgos": 2, "totalCitizens": 5, "totalGovernmentUsers": 1,
    "totalCleanupProjects": 3, "totalPollutionReports": 7,
    "totalPlasticCollectedKg": 11800, "totalPlasticGoalKg": 29400
  },
  "userGrowthOverTime": [{ "month": "2026-11", "count": 12 }],
  "projectsByStatus": [{ "status": "active", "count": 1 }],
  "usersByRole": [{ "role": "Citizen", "value": 5 }]
}
```

Setting a user to `inactive` stops them logging in (auth-api returns 403).
