# Security notes

BlueCycle is a prototype. This page lists what is and isn't protected today, so nobody deploys it publicly by mistake.

## What is protected

- **Passwords** are hashed with bcrypt (cost 12) and never returned by any API (`select: false` on the field).
- **Login errors** don't reveal whether an email exists ("Invalid email or password").
- **Deactivated accounts** (set by an admin) can't log in.
- **Admin accounts** can't be created through public signup, only with `npm run create-admin`.
- **CORS**: each API only accepts browser requests from the origins in its `CLIENT_URL`.
- **Mass assignment**: update endpoints only accept a fixed list of fields (`pick()` in server-core), so a client can't overwrite `_id`, timestamps or hidden fields.
- **Input validation**: malformed ids, malformed JSON and invalid fields return 400 instead of crashing.
- **Uploads**: images only, max 5 MB, random server-side filenames (the user's filename is never used as a path). Rejected reports delete their upload.
- **Error details** are hidden from 500 responses when `NODE_ENV=production`.
- **No secrets in git**: `.env` files are ignored; only `.env.example` files (no secrets) are committed.

## Known gaps (fix before any public deployment)

### 1. Dashboard APIs don't authenticate callers (critical)

Login checks the password and redirects the browser, but it doesn't issue a token, and the corporate, NGO, government, citizen and admin APIs don't check who is calling. Anyone who can reach an API can read and change its data.

**Recommended fix:**

1. In `auth-api`, issue a signed JWT on login (for example with `jsonwebtoken`, using a `JWT_SECRET` from `.env`), containing `sub` (user id) and `role`.
2. Put all apps behind one origin with a reverse proxy (for example `/corporate`, `/ngo`, `/api/ngo`) so the token can be stored in an **HttpOnly, Secure, SameSite** cookie and shared.
3. Add a `requireAuth(roles)` middleware to `@bluecycle/server-core` that checks the token and the role, and apply it to every router.
4. Link each profile document to `userId`, so each user edits their own profile instead of the shared singleton.

### 2. Admin "authentication" is a fixed header

`admin-api` only checks for the header `x-admin-role: ADMIN`. The admin app sends it on every request, so anyone can send it. Replace it with the `requireAuth(["Admin"])` check above.

### 3. Other hardening to add

- **Rate limiting** on `/api/auth/login` and `/api/auth/signup` (for example `express-rate-limit`) to slow down password guessing.
- **Security headers** with `helmet`.
- **HTTPS** everywhere in production.
- **Image checks**: the upload filter trusts the browser-reported MIME type. Check the file's actual content (for example with `file-type`) and consider re-encoding images.
- **Password policy**: only a minimum of 8 characters is enforced today.
- **Admin safety**: nothing stops an admin from deleting or deactivating the last admin account.
- **Database access**: use a dedicated MongoDB user per service with access only to its own database (admin-api additionally needs access to the auth, NGO and citizen databases).
