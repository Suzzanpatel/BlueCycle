# Setup guide

This guide gets BlueCycle running on your machine and explains every configuration option.

## 1. Prerequisites

| Tool | Version | Check with |
| --- | --- | --- |
| Node.js | 20 or newer (22 recommended) | `node -v` |
| npm | 9 or newer (comes with Node) | `npm -v` |
| MongoDB | 6 or newer, on `localhost:27017` | `mongosh --eval "db.version()"` |

**Getting MongoDB**, pick one:

- **Docker:** `npm run db:up` (uses `docker-compose.yml`, keeps data in a Docker volume). Stop it with `npm run db:down`.
- **Local install:** [MongoDB Community Server](https://www.mongodb.com/try/download/community), then start the `mongod` service.
- **MongoDB Atlas (cloud):** create a free cluster and put its connection string in each service's `MONGO_URI`.

You don't need to create databases or collections by hand. MongoDB creates them on first write, and each service inserts demo data when its collections are empty.

## 2. Install and configure

```bash
npm install       # one install for every app and service (npm workspaces)
npm run setup     # creates apps/*/.env and services/*/.env from the .env.example files
```

`npm run setup` never overwrites an existing `.env`. The defaults work out of the box for a local MongoDB, so you only need to edit `.env` files if you use different ports or a remote database.

## 3. Run

```bash
npm run dev
```

This starts 14 processes: 7 APIs and 7 Vite dev servers. Output from each is labelled. Press `Ctrl+C` once to stop them all.

Then open http://localhost:5173.

### Running only part of the system

You rarely need everything at once. To work on one dashboard, start its API and its app in two terminals:

```bash
npm run dev:services:ngo
npm run dev:apps:ngo
```

Names you can use: `landing`, `auth`, `corporate`, `ngo`, `government`, `citizen`, `admin`.

Notes:

- To log in through the website you also need `auth` (API and app).
- The **admin API** reads the auth, NGO and citizen databases directly. Those services don't need to be running, but their databases must be reachable.

### Create an admin account

Admins can't sign up through the website. Create one from the command line (MongoDB must be running):

```bash
npm run create-admin -- "Admin Name" admin@example.com "StrongPassword123"
```

If the email already exists, that account is promoted to Admin and its password is reset.

## 4. Environment variables

### APIs (`services/*/.env`)

| Variable | Used by | Meaning | Default |
| --- | --- | --- | --- |
| `PORT` | all | Port the API listens on. | see table below |
| `MONGO_URI` | all | MongoDB connection string for the service's own database. | `mongodb://127.0.0.1:27017/<db>` |
| `CLIENT_URL` | all | Comma-separated browser origins allowed to call the API (CORS). Must match the app's address exactly, including `localhost` vs `127.0.0.1`. | the matching app's port |
| `SEED_DATA` | corporate, ngo, government, citizen, admin | `true` inserts demo data into empty collections on startup; `false` disables it. | `true` |
| `AUTH_MONGO_URI` | admin | Auth database (user accounts). | `.../ocean_platform` |
| `NGO_MONGO_URI` | admin | NGO database (cleanup projects). | `.../ocean_ngo_portal` |
| `CITIZEN_MONGO_URI` | admin | Citizen database (pollution reports). | `.../ocean_citizen_dashboard` |
| `NODE_ENV` | all | Set to `production` to hide internal error details in 500 responses. | unset |

### Web apps (`apps/*/.env`)

Vite only exposes variables that start with `VITE_`. Restart the dev server after changing them.

| Variable | Used by | Meaning |
| --- | --- | --- |
| `VITE_API_BASE_URL` | all | Base URL of the app's API, e.g. `http://localhost:5004`. |
| `VITE_AUTH_URL` | landing + dashboards | Login page that the Login/Signup/Logout buttons open. |
| `VITE_CORPORATE_URL`, `VITE_NGO_URL`, `VITE_GOVERNMENT_URL`, `VITE_CITIZEN_URL`, `VITE_ADMIN_URL` | auth | Dashboard each role is redirected to after logging in. |

### Port map

| App | Port | API | Port |
| --- | --- | --- | --- |
| landing | 5173 | landing-api | 5001 |
| auth | 5174 | auth-api | 5000 |
| corporate | 5176 | corporate-api | 5003 |
| ngo | 5177 | ngo-api | 5004 |
| government | 5178 | government-api | 5005 |
| citizen | 5179 | citizen-api | 5006 |
| admin | 5180 | admin-api | 5007 |

App ports are fixed (`strictPort: true` in each `vite.config.js`). If a port is busy, Vite stops with an error instead of quietly moving to another port, which would break CORS. To change an app's port, update its `vite.config.js` **and** the `CLIENT_URL` of its API.

## 5. Production build

```bash
npm run build
```

Each app's static files are written to `apps/<name>/dist/` and can be served by any static host. Set the `VITE_*` variables to the deployed API URLs **before** building, because they are compiled into the bundle. Run the APIs with `npm start -w @bluecycle/<name>-api`, and set `NODE_ENV=production` and `CLIENT_URL` to the deployed app origins.

Read [SECURITY.md](SECURITY.md) before deploying anywhere public.

## 6. Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `failed to start: MONGO_URI is missing` | No `.env` file. Run `npm run setup`. |
| `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running. Start it (`npm run db:up`), or fix `MONGO_URI`. |
| Page shows *"Could not load …: Cannot reach the server at http://localhost:50xx"* | That API isn't running. Start it with `npm run dev:services:<name>`. |
| Page shows *"Origin not allowed by CORS policy"* (403) | You opened the app on a different address than the API allows, e.g. `127.0.0.1` vs `localhost` or another port. Add the address to the API's `CLIENT_URL`. |
| `Port 5177 is already in use` | Another process (often an old dev server) holds the port. Stop it, or change the port as described above. |
| Login works but you aren't redirected | The account's role has no dashboard URL configured. Check the `VITE_*_URL` values in `apps/auth/.env`. |
| *"This account has been deactivated"* | An admin set the user to `inactive` in the admin panel. |
| Demo data didn't appear | Seeding only runs on **empty** collections and when `SEED_DATA` isn't `false`. Drop the database to re-seed. |
| Photo upload fails with *"Only image uploads are allowed."* | The citizen API accepts image files only, up to 5 MB. |
