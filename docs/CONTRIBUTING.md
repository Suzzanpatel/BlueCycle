# Contributing

## Conventions

- **ES modules everywhere** (`"type": "module"`). Use `import`/`export` and include the `.js` extension in relative server imports.
- **Formatting:** 2-space indent, double quotes, semicolons, LF line endings (see `.editorconfig`).
- **Naming:** React components and page files use `PascalCase.jsx`. Server files use `camelCase.js`. Mongoose models use singular `PascalCase` (`Project`, `Volunteer`).
- **Responses:** success responses are JSON objects, never bare arrays (`{ projects: [...] }`). Errors are `{ message }`.
- **Never commit** `.env` files, `node_modules/`, `dist/` or `uploads/` (already in `.gitignore`).

## Adding an endpoint to a service

1. **Model**: add or extend a schema in `src/models/`.
2. **Controller**: write an `async` function in `src/controllers/`. Don't wrap it in try/catch just to send a 500. Let errors throw and the shared error handler will format them. Use `pick(req.body, ALLOWED_FIELDS)` for anything written to the database.
3. **Route**: register it in `src/routes/`, wrapped in `asyncHandler(...)`. Add `validateObjectId("id")` before handlers that take an `:id`.
4. **Docs**: add the endpoint to [API.md](API.md).

```js
// routes/ngoRoutes.js
router.put("/projects/:id", validateObjectId("id"), asyncHandler(updateNgoProject));
```

## Adding a page to a dashboard app

1. Create `src/pages/MyPage.jsx`.
2. Load data with the shared hook and show the shared loading/error state:

   ```jsx
   import { useApi } from "@bluecycle/web-core";
   import LoadState from "../components/LoadState";
   import { api } from "../config";

   export default function MyPage() {
     const { data, error, reload } = useApi(() => api("/api/ngo/something"));
     if (!data) return <LoadState error={error} onRetry={reload} label="something" />;
     return <section className="surface-card">…</section>;
   }
   ```

3. For writes, use `await api(path, { method: "POST", body })` in a `try/catch` and show the error message to the user.
4. Add the page to the `tabs` list and the `pages` map in `src/App.jsx`.

## Adding a new service + app

1. Copy an existing pair, for example `services/ngo-api` and `apps/ngo`.
2. Rename the packages in both `package.json` files (`@bluecycle/<name>-api`, `@bluecycle/<name>-app`).
3. Choose a free API port and app port. Update `.env.example`, the `defaultPort` in `server.js`, `defaultOrigins`, and `vite.config.js`.
4. Add `dev:services:<name>` and `dev:apps:<name>` scripts to the root `package.json`.
5. Run `npm install` at the root to link the new workspaces.
6. Document the service in the README port table, [ARCHITECTURE.md](ARCHITECTURE.md) and [API.md](API.md).

## Before opening a pull request

```bash
npm run build                                  # every app must build
npm run dev:services:<name>                    # the service must start and connect
curl http://localhost:<port>/api/health        # → { "ok": true, "database": "connected" }
```
