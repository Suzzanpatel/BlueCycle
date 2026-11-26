# BlueCycle — Ocean Plastic Solution Ecosystem

BlueCycle is a web platform for tracking, preventing and recovering ocean plastic. It connects the four groups that have to work together to fix the problem, and gives each one its own dashboard:

| Who | What they do in BlueCycle |
| --- | --- |
| **Corporates** | Log their plastic footprint by type, follow ESG reports, and fund NGO cleanup projects. |
| **NGOs** | Create and manage cleanup projects, record how much plastic was collected, track volunteers. |
| **Citizens** | Report pollution (with a photo), join cleanup events, and earn achievement badges. |
| **Government** | See pollution hotspots on a map, monitor corporate compliance, publish policy reports. |
| **Admins** | Manage every user account and project, and see platform-wide statistics. |

A public landing page introduces the project, and a shared login page sends each user to the dashboard for their role.

---

## Contents

- [Quick start](#quick-start)
- [What runs where](#what-runs-where)
- [Repository layout](#repository-layout)
- [Useful commands](#useful-commands)
- [Documentation](#documentation)
- [Known limitations](#known-limitations)

---

## Quick start

**You need:** Node.js 20 or newer, and MongoDB 6+ running on `localhost:27017` (`npm run db:up` starts one in Docker if you have Docker).

```bash
git clone https://github.com/Suzzanpatel/BlueCycle.git
cd BlueCycle

npm install          # installs every app and service at once (npm workspaces)
npm run setup        # creates a .env file for each app/service from its .env.example
npm run db:up        # optional: start MongoDB in Docker
npm run dev          # starts all 7 APIs and all 7 web apps
```

Then open **http://localhost:5173** (landing page) and click **Signup**.

To create an administrator account (admins can't sign up through the website):

```bash
npm run create-admin -- "Your Name" admin@example.com "a-strong-password"
```

Demo data is inserted automatically the first time each service starts with an empty database. Set `SEED_DATA=false` in a service's `.env` to turn that off.

Full setup instructions, including running only one dashboard and troubleshooting, are in [docs/SETUP.md](docs/SETUP.md).

---

## What runs where

Each dashboard is a separate React app with its own API. Every app runs on a fixed port, because each API only accepts requests from its own app's address (CORS).

| Area | Web app | API | MongoDB database |
| --- | --- | --- | --- |
| Landing page | [localhost:5173](http://localhost:5173) | `landing-api` · 5001 | `ocean_landing` |
| Login / Signup | [localhost:5174](http://localhost:5174) | `auth-api` · 5000 | `ocean_platform` |
| Corporate | [localhost:5176](http://localhost:5176) | `corporate-api` · 5003 | `ocean_corporate_dashboard` |
| NGO | [localhost:5177](http://localhost:5177) | `ngo-api` · 5004 | `ocean_ngo_portal` |
| Government | [localhost:5178](http://localhost:5178) | `government-api` · 5005 | `ocean_government_portal` |
| Citizen | [localhost:5179](http://localhost:5179) | `citizen-api` · 5006 | `ocean_citizen_dashboard` |
| Admin | [localhost:5180](http://localhost:5180) | `admin-api` · 5007 | `ocean_admin_panel` (+ reads auth, NGO and citizen DBs) |

Every API has a health check at `GET /api/health`.

```mermaid
flowchart LR
  L[Landing 5173] -->|Login / Signup| A[Auth app 5174]
  A -->|POST /api/auth/login| AA[(auth-api 5000)]
  A -->|redirect by role| C[Corporate 5176] & N[NGO 5177] & G[Government 5178] & Z[Citizen 5179] & AD[Admin 5180]
  L --> LA[(landing-api 5001)]
  C --> CA[(corporate-api 5003)]
  N --> NA[(ngo-api 5004)]
  G --> GA[(government-api 5005)]
  Z --> ZA[(citizen-api 5006)]
  AD --> ADA[(admin-api 5007)]
  ADA -. manages users .-> AA
  ADA -. manages projects .-> NA
  ADA -. counts reports .-> ZA
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the pieces fit together.

---

## Repository layout

```
BlueCycle/
├── apps/                    React + Vite front-ends (one per audience)
│   ├── landing/             public marketing page + contact form
│   ├── auth/                login and signup; redirects to the right dashboard
│   ├── corporate/           corporate dashboard
│   ├── ngo/                 NGO portal
│   ├── government/          government portal (Leaflet map)
│   ├── citizen/             citizen dashboard
│   └── admin/               admin panel
│
├── services/                Express + Mongoose APIs (one per app)
│   ├── landing-api/
│   ├── auth-api/            (+ scripts/create-admin.js)
│   ├── corporate-api/
│   ├── ngo-api/
│   ├── government-api/
│   ├── citizen-api/         (+ uploads/ for report photos, git-ignored)
│   └── admin-api/
│
├── packages/                code shared by the apps and services
│   ├── server-core/         Express/Mongo bootstrap, CORS, JSON error handling, helpers
│   └── web-core/            fetch wrapper, useApi() loading hook, logout helper
│
├── docs/                    architecture, API reference, setup, security notes
├── scripts/setup-env.js     creates .env files from the examples
├── docker-compose.yml       local MongoDB
└── package.json             npm workspaces + scripts that run everything
```

Every service follows the same internal layout:

```
services/<name>/
├── .env.example
├── package.json
└── src/
    ├── server.js            creates the app, mounts routes, starts the service
    ├── seed.js              demo data for empty databases (where applicable)
    ├── routes/              URL → controller mapping
    ├── controllers/         request handling and business logic
    ├── models/              Mongoose schemas
    ├── middleware/          (admin-api only)
    └── config/              (citizen-api: upload folder; admin-api: external DB connections)
```

Every dashboard app follows the same layout:

```
apps/<name>/
├── .env.example
├── index.html
├── vite.config.js           fixed dev port
└── src/
    ├── main.jsx             React entry point
    ├── App.jsx              tab navigation
    ├── config.js            API URL and API client
    ├── components/          Sidebar, Topbar, cards, LoadState
    ├── pages/               one file per tab
    └── styles.css
```

---

## Useful commands

All commands run from the repository root.

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies for every workspace. |
| `npm run setup` | Copy each `.env.example` to `.env` (never overwrites). |
| `npm run dev` | Start all APIs and all web apps together. |
| `npm run dev:services` | Start only the 7 APIs. |
| `npm run dev:apps` | Start only the 7 web apps. |
| `npm run dev:services:ngo` / `npm run dev:apps:ngo` | Start one API / one app (replace `ngo` with any area). |
| `npm run build` | Production build of every web app (output in `apps/*/dist`). |
| `npm run create-admin -- "Name" email password` | Create or promote an Admin account. |
| `npm run db:up` / `npm run db:down` | Start / stop the Docker MongoDB. |

---

## Documentation

| Document | Contents |
| --- | --- |
| [docs/SETUP.md](docs/SETUP.md) | Prerequisites, environment variables, running parts of the system, troubleshooting. |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How apps, services and databases fit together; data ownership; shared packages. |
| [docs/API.md](docs/API.md) | Every endpoint of every service, with request and response examples. |
| [docs/SECURITY.md](docs/SECURITY.md) | Current security limitations and what to do before going to production. |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | Code conventions and how to add a page, endpoint or new service. |
| [CHANGELOG.md](CHANGELOG.md) | Everything that was fixed and reorganised in this version. |

---

## Known limitations

BlueCycle is a working prototype, not yet a production system. The most important gaps:

- **No real authentication on the dashboards.** Login checks the password and redirects, but the dashboard APIs do not check who is calling. Anyone who knows a dashboard URL can use it. See [docs/SECURITY.md](docs/SECURITY.md).
- **One profile per dashboard.** Each dashboard has a single shared profile (one company, one NGO, one agency, one citizen) rather than one per logged-in user.
- **Separate data per dashboard.** Corporate projects, NGO projects and government pollution data live in different databases and are not yet linked (only the admin panel reads across databases).
- **Demo content.** Seeded data, the landing-page statistics and the report download links (`example.com`) are placeholders.
