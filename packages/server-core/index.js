/**
 * @bluecycle/server-core
 *
 * Shared bootstrap for every BlueCycle API service:
 *   - loads the service's .env file
 *   - builds an Express app with CORS + JSON parsing + /api/health
 *   - provides a single JSON error handler (validation, bad ids, duplicates, upload errors)
 *   - connects to MongoDB, runs optional seeding, then starts listening
 */
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

/** Error with an HTTP status code. Throw it from a controller to return that status. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Wraps an async route handler so rejected promises reach the error handler. */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Route middleware: responds 400 when the given route param is not a valid MongoDB ObjectId. */
export const validateObjectId =
  (param = "id") =>
  (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[param])) {
      return res.status(400).json({ message: `Invalid ${param}.` });
    }
    return next();
  };

/** Returns a copy of `source` containing only the listed keys that are not undefined. */
export function pick(source = {}, keys = []) {
  return keys.reduce((acc, key) => {
    if (source[key] !== undefined) acc[key] = source[key];
    return acc;
  }, {});
}

/** Parses a comma-separated list of origins. */
export function parseOrigins(value, fallback = []) {
  const list = (value || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return list.length ? list : fallback;
}

/** Central JSON error handler. Must be registered after all routes. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err?.message === "CORS origin not allowed") {
    return res.status(403).json({ message: "Origin not allowed by CORS policy." });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: "Validation failed.", details });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Invalid value for ${err.path}.` });
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value";
    return res.status(409).json({ message: `That ${field} is already in use.` });
  }
  if (err?.name === "MulterError" || err?.isUploadError) {
    return res.status(400).json({ message: err.message });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON." });
  }

  console.error(err);
  const body = { message: "Internal server error." };
  if (process.env.NODE_ENV !== "production") body.error = err?.message;
  return res.status(500).json(body);
}

/**
 * Creates an Express app with CORS, JSON body parsing and a health endpoint.
 * Mount routes on the returned app, then pass it to `startService`.
 */
export function createApp({ serviceName, defaultOrigins = [] }) {
  dotenv.config();

  const app = express();
  const allowedOrigins = parseOrigins(process.env.CLIENT_URL, defaultOrigins);

  app.use(
    cors({
      origin(origin, callback) {
        // Requests without an Origin header (curl, server-to-server) are allowed.
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error("CORS origin not allowed"));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (req, res) => {
    res.status(200).json({
      ok: true,
      service: serviceName,
      database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
  });

  return app;
}

/**
 * Adds the 404 + error handlers, connects to MongoDB (unless `useDatabase` is false),
 * runs `seed` if provided, and starts the HTTP server.
 */
export async function startService(app, { serviceName, defaultPort, useDatabase = true, seed } = {}) {
  app.use((req, res) => res.status(404).json({ message: "Route not found." }));
  app.use(errorHandler);

  const port = Number(process.env.PORT) || defaultPort;

  try {
    if (useDatabase) {
      const uri = process.env.MONGO_URI;
      if (!uri) throw new Error("MONGO_URI is missing. Copy .env.example to .env and set it.");
      await mongoose.connect(uri);
      console.log(`[${serviceName}] MongoDB connected.`);
      if (seed && process.env.SEED_DATA !== "false") {
        await seed();
      }
    }

    const server = app.listen(port, () => {
      console.log(`[${serviceName}] listening on http://localhost:${port}`);
    });

    const shutdown = async () => {
      server.close();
      await mongoose.disconnect();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

    return server;
  } catch (error) {
    console.error(`[${serviceName}] failed to start:`, error.message);
    process.exit(1);
  }
}

/** Formats a date as "YYYY-MM" so monthly charts don't merge the same month from different years. */
export function monthKey(dateValue) {
  const d = new Date(dateValue);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Groups items by month and sums a value (or counts when `valueOf` is omitted). Sorted chronologically. */
export function groupByMonth(items, dateOf, valueOf = () => 1) {
  const map = new Map();
  for (const item of items) {
    const date = dateOf(item);
    if (!date) continue;
    const key = monthKey(date);
    map.set(key, (map.get(key) || 0) + (Number(valueOf(item)) || 0));
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, value]) => ({ month, value }));
}
