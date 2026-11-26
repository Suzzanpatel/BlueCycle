# Changelog

## 1.1.0 — Restructure and bug-fix release

### Repository clean-up

- **Removed 42,339 committed `node_modules` files**, which made the repository about 650 MB. Dependencies now install with a single `npm install`.
- **Removed 12 committed `.env` files.** Each `.env.example` is now complete and documented, and `npm run setup` creates the `.env` files.
- Removed stray files: an empty file named `127.0.0.1` (an accidental shell redirect) and a root `home.jsx` that wasn't used by anything.
- Removed 14 separate `package-lock.json` files in favour of one root lockfile.
- Added `.gitignore`, `.editorconfig`, `.nvmrc` and `docker-compose.yml` (local MongoDB).

### New layout

| Before | After |
| --- | --- |
| `frontend/` | `apps/landing/` |
| `client/` (files at its root, not in `src/`) | `apps/auth/src/` |
| `corporate-client/`, `ngo-client/`, … | `apps/corporate/`, `apps/ngo/`, … |
| `backend/` | `services/landing-api/` |
| `server/` | `services/auth-api/` |
| `corporate-server/`, `ngo-server/`, … | `services/corporate-api/`, `services/ngo-api/`, … |
| code at each server's root | `services/*/src/` |
| seed data inside each `server.js` | `services/*/src/seed.js` |
| bootstrap code copied 7 times | `packages/server-core` |
| fetch/loading code copied ~25 times | `packages/web-core` |

The root `package.json` is an **npm workspace**: `npm run dev` starts everything, and `npm run dev:apps:<name>` / `npm run dev:services:<name>` start one piece.

### Fixes: whole platform

- **Port conflicts and broken CORS.** No `vite.config.js` set a port, so every app tried to use 5173 and Vite moved the rest to whatever was free. Each API only allowed one specific port, so most dashboards failed with CORS errors depending on start order. Every app now has a fixed, documented port (`strictPort`), matching its API's `CLIENT_URL`.
- **Two APIs on port 5000.** `backend/` and `server/` both defaulted to 5000, and `corporate-server/.env.example` used 5000 as well. Each service now has its own port (5000, 5001, 5003–5007).
- **Corporate app called the wrong server.** Its fallback API URL and `.env.example` pointed at `localhost:5000` (the auth server) instead of the corporate API.
- **Pages stuck on "Loading…" forever** when an API was down or returned an error. Every page now shows the error and a **Retry** button.
- **Unhandled promise rejections** on Save/Delete in the NGO and admin tables: failures gave no feedback. They now show an error message.
- **Async errors in Express 4** weren't caught centrally. Every route now goes through `asyncHandler` and one JSON error handler.
- **Malformed ids** (for example `/projects/abc`) caused 500 CastErrors. They now return 400.
- **Monthly charts merged years.** "Mar 2025" and "Mar 2026" were added together, and month order depended on insertion. Months are now grouped as `YYYY-MM` and sorted.
- **Logout buttons did nothing** in all five dashboards. They now return to the login page.
- **Top-bar names were hard-coded** ("Maya Rivers", "BlueWave Industries", …) until the Profile tab was opened. They now load from the profile on start.
- Destructive actions (delete user, delete project) now ask for confirmation.
- Empty lists now show a short message instead of a blank area.

### Fixes: landing page and authentication

- **Login, Signup and the hero buttons did nothing.** They now open the auth app (the Signup buttons open the signup tab).
- **The contact form posted to port 5001, which nothing listened on.** `landing-api` now runs on 5001 and stores messages in MongoDB instead of an in-memory array.
- **Removed a second, insecure auth system** from the old `backend/`. It kept users in memory with **plaintext passwords**.
- **Login didn't go anywhere.** After a successful login the user is now redirected to the dashboard for their role.
- `User` model: added `status` (active/inactive) and the `Admin` role. The password field is excluded from queries by default. Login refuses deactivated accounts. Public signup still can't create Admins. Added `npm run create-admin`.

### Fixes: admin panel

- **The admin panel managed fake data.** It had its own database with five hard-coded users and three made-up projects, so real sign-ups and real NGO projects never appeared. It now reads and edits the real `users` (auth database), `projects` (NGO database) and pollution reports (citizen database).
- **"Plastic Collected" showed the sum of project *goals*.** It now shows the actual kg collected, with the goal alongside.
- **The role dropdown had no "Admin" option.** Editing an admin showed "Corporate", and pressing Save would demote them.
- Removed a duplicate "View" button that did the same as "Edit", and a non-functional notifications button.

### Fixes: corporate dashboard

- **Made-up metrics replaced with real data:**
  - *Plastic Reduced* was `usage × 0.22`. It's now the sum of reductions in published reports.
  - *Cleanup Contributions (USD)* was `kg reduced × 1.6`. It's now the sum of actual funding pledges.
  - *ESG Score* fell back to a hard-coded `72` with no reports. It now shows "—".
  - Removed hard-coded captions "+14.6% year-over-year" and "A- sustainability benchmark".
- **"Fund Project" did nothing.** It now records a pledge (`POST /api/projects/:id/fund`, new `Funding` model) and shows the total funded per project.
- **"Other" plastic type** was allowed by the database but missing from the form.
- **ESG trend chart ran backwards in time** (sorted newest first). It now reads oldest to newest.
- Seeded sample footprint entries so the dashboard isn't empty on first run.

### Fixes: NGO portal

- **New projects got a fabricated "collected" amount** (34% of the goal). They now start at 0 kg, and the NGO can record collected kg in *Manage Projects*.
- **Mass assignment:** project updates passed the whole request body to MongoDB. Only known fields are accepted now.
- Deleting a project now unassigns its volunteers instead of leaving dangling references.
- Volunteers are seeded even when projects already exist.

### Fixes: government portal

- **Map showed no markers.** It was centred on India at zoom 4 while every hotspot is in the USA. The map now zooms to fit all hotspots, and markers are coloured and sized by severity.
- **"Active Cleanup Projects" was mislabelled.** It counted pollution reports of Moderate severity or higher. It's now labelled "Reports Needing Action".
- Map popups show the location name as well as the region.

### Fixes: citizen dashboard

- **Photo uploads always failed.** The `uploads/` folder didn't exist, and the path depended on which directory the server was started from. The folder is now created on startup at a fixed location.
- **Upload errors returned an HTML error page** (for example for a non-image file). They now return a JSON 400. Files from rejected reports are deleted.
- **Every badge counted as earned**, regardless of thresholds. Achievements now have a `metric` and are earned only when it reaches the `threshold`. The Impact page shows earned and locked badges.
- **Join errors were shown in green** with the success style.
- **"Join" stayed clickable after joining.** Events now show "Joined ✓".
- The file input wasn't cleared after submitting a report.
- The "Contribution Types" chart actually showed reports by severity. It's renamed to match.

### Documentation

- New `README.md`, `docs/SETUP.md`, `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/SECURITY.md`, `docs/CONTRIBUTING.md` and this changelog.
