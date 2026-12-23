import { MongoClient } from "mongodb";

/**
 * Next.js-runtime MongoClient singleton (serverless-hardened).
 *
 * Production symptom fixed: MongoTopologyClosedError on every DB-backed auth
 * request (e.g. GET /api/auth/jwks -> 500). On Vercel, the function instance
 * can be frozen/thawed between invocations; the driver topology of the cached
 * client ends up closed, and a Db captured at module init then fails forever
 * for that warm instance. The adapter therefore receives `adapterDb`, a proxy
 * that resolves a HEALTHY Db (recreating the client when its topology is
 * closed) on every operation. Exactly one live client exists per warm runtime.
 */
const globalForMongo =
  globalThis.__bechedawMongo ||
  (globalThis.__bechedawMongo = { client: null, connectPromise: null, connectedOnce: false });

function createClient() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  return new MongoClient(process.env.MONGODB_URI, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxConnecting: 2,
    serverSelectionTimeoutMS: 10000,
  });
}

function isClientUsable(client) {
  if (!client) return false;
  // Topology still attached but closed (seen mid-close in serverless logs).
  if (client.topology?.s?.state === "closed") return false;
  // Topology detached after we once connected successfully => client was closed.
  if (globalForMongo.connectedOnce && !client.topology) return false;
  return true;
}

export function getMongoClient() {
  if (!isClientUsable(globalForMongo.client)) {
    globalForMongo.client = createClient();
    globalForMongo.connectPromise = null;
    globalForMongo.connectedOnce = false;
  }
  return globalForMongo.client;
}

export function getDb() {
  return getMongoClient().db(process.env.MONGODB_DATABASE || "bechedaw");
}

/**
 * Db facade for mongodbAdapter: every property access resolves against the
 * currently healthy Db, so a client closed by the serverless runtime is
 * transparently replaced instead of poisoning the warm instance.
 */
export const adapterDb = new Proxy(
  {},
  {
    get(_target, prop) {
      const db = getDb();
      const value = Reflect.get(db, prop, db);
      return typeof value === "function" ? value.bind(db) : value;
    },
  },
);

/** Warm the connection once; a failure clears the cached promise so a retry can reconnect. */
export function ensureDbConnected() {
  if (!globalForMongo.connectPromise) {
    const client = getMongoClient();
    const p = client
      .connect()
      .then(() => {
        if (globalForMongo.client === client) globalForMongo.connectedOnce = true;
      })
      .catch((err) => {
        if (globalForMongo.connectPromise === p) {
          globalForMongo.connectPromise = null;
          globalForMongo.connectedOnce = false;
          if (globalForMongo.client === client) globalForMongo.client = null;
          client.close().catch(() => {});
        }
        throw err;
      });
    globalForMongo.connectPromise = p;
  }
  return globalForMongo.connectPromise;
}
