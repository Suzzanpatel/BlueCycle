import mongoose from "mongoose";

/**
 * The admin panel manages data owned by other services, so it opens its own connection to
 * each of their databases. Each URI can be overridden in .env; defaults match the other
 * services' .env.example files.
 */
const uris = {
  auth: () => process.env.AUTH_MONGO_URI || "mongodb://127.0.0.1:27017/ocean_platform",
  ngo: () => process.env.NGO_MONGO_URI || "mongodb://127.0.0.1:27017/ocean_ngo_portal",
  citizen: () => process.env.CITIZEN_MONGO_URI || "mongodb://127.0.0.1:27017/ocean_citizen_dashboard"
};

const connections = {};

/** Returns a lazily-created connection to another service's database. */
export function getConnection(name) {
  if (!connections[name]) {
    connections[name] = mongoose.createConnection(uris[name]());
  }
  return connections[name];
}

/** Waits until every external connection is open (called during startup). */
export async function connectExternalDatabases() {
  await Promise.all(Object.keys(uris).map((name) => getConnection(name).asPromise()));
}
