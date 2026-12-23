import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { adapterDb, ensureDbConnected, getDb } from "./mongodb.js";

/**
 * Better Auth lives ONLY in this Next.js application.
 * Express never imports Better Auth — it verifies these JWTs via JWKS (jose).
 * Issuer/audience below must match AUTH_ISSUER / AUTH_AUDIENCE on Express.
 *
 * Origin handling (the "Invalid Origin" fix): with no explicit trustedOrigins,
 * Better Auth trusts ONLY the origin of BETTER_AUTH_URL. Production had that
 * pointing at the Express backend domain, so every browser sign-in/up POST
 * from the frontend domain was rejected. Base URL is now resolved defensively:
 * a localhost BETTER_AUTH_URL/NEXT_PUBLIC_APP_URL is ignored in production
 * (falls through to VERCEL_URL / request-derived trust), and trustedOrigins
 * additionally includes the actual request origin, any
 * BETTER_AUTH_TRUSTED_ORIGINS entries, and https://*.vercel.app.
 */
void ensureDbConnected().catch(() => {});

function originOf(value) {
  if (!value) return "";
  try {
    return new URL(String(value)).origin;
  } catch {
    return "";
  }
}
function isLocalOrigin(origin) {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}
const isProduction = process.env.NODE_ENV === "production";
function pickOrigin(...values) {
  for (const v of values) {
    const o = originOf(v);
    if (o && !(isProduction && isLocalOrigin(o))) return o;
  }
  return "";
}

const baseURL =
  pickOrigin(process.env.BETTER_AUTH_URL, process.env.NEXT_PUBLIC_APP_URL) ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  "http://localhost:3000";
const issuer = baseURL;
const audience = process.env.JWT_AUDIENCE || process.env.AUTH_AUDIENCE || "bechedaw-api";

async function trustedOrigins(request) {
  const origins = new Set([baseURL]);
  for (const raw of (process.env.BETTER_AUTH_TRUSTED_ORIGINS || "").split(",")) {
    const o = raw.trim().replace(/\/+$/, "");
    if (o) origins.add(o);
  }
  origins.add("https://*.vercel.app");
  if (!isProduction) origins.add("http://localhost:3000");
  try {
    const forwardedHost = request?.headers?.get?.("x-forwarded-host");
    const forwardedProto = request?.headers?.get?.("x-forwarded-proto");
    if (forwardedHost && forwardedProto) {
      origins.add(`${forwardedProto}://${forwardedHost}`);
    } else if (request?.url) {
      const o = originOf(request.url);
      if (o) origins.add(o);
    }
  } catch {}
  return [...origins].filter(Boolean);
}

export const auth = betterAuth({
  baseURL,
  trustedOrigins,
  // Self-healing Db facade: resolves a live MongoDB client per operation.
  database: mongodbAdapter(adapterDb),
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      phone: { type: "string", required: false, defaultValue: "", input: true },
      address: { type: "string", required: false, defaultValue: "", input: true },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false, // server-controlled: pending on seller signup, then admin-approved only
      },
      businessName: { type: "string", required: false, defaultValue: "", input: true },
      businessDescription: { type: "string", required: false, defaultValue: "", input: true },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false, // admin-only, changed via Express
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          let role = user.role || "user";
          if (role === "vendor") role = "seller"; // legacy PizzaHub role name
          // Public registration may only create user/seller — admin is never allowed via signup.
          if (role === "admin") {
            throw new APIError("BAD_REQUEST", { message: "Admin registration is not allowed" });
          }
          if (!["user", "seller"].includes(role)) {
            throw new APIError("BAD_REQUEST", { message: "Invalid account type" });
          }
          return {
            data: {
              ...user,
              role,
              sellerStatus: role === "seller" ? "pending" : "",
              isBanned: false,
            },
          };
        },
        after: async (user) => {
          // Seller signups create a pending sellerApplications record so admins
          // can review/approve them in Manage Sellers (same queue as in-app applications).
          if (user.role !== "seller") return;
          try {
            const db = getDb();
            await db.collection("sellerApplications").insertOne({
              userId: String(user.id || user._id),
              businessName: user.businessName || "",
              businessDescription: user.businessDescription || "",
              nidOrDocument: "",
              status: "pending",
              reviewedBy: null,
              reviewedAt: null,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          } catch (e) {
            console.error("[auth] failed to create seller application:", e?.message);
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: { alg: "EdDSA", crv: "Ed25519" },
      },
      jwt: {
        issuer,
        audience,
        expirationTime: "15m",
      },
    }),
  ],
});
