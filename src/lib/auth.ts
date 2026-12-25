import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins/jwt";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient, type Db } from "mongodb";

// One MongoClient per Next.js process (cached across HMR reloads). If the
// initial connection fails (e.g. transient TLS errors), the cached
// client/topology can be permanently closed, so the rejected connection
// promise clears the cache and the next operation builds a fresh client.
declare global {
  var __pizzaHubMongoClient: MongoClient | undefined;
  var __pizzaHubMongoDb: Db | undefined;
  var __pizzaHubMongoPromise: Promise<MongoClient> | undefined;
}

function currentDb(): Db {
  if (!globalThis.__pizzaHubMongoDb) {
    const client = new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017", { serverSelectionTimeoutMS: 10000 });
    globalThis.__pizzaHubMongoClient = client;
    globalThis.__pizzaHubMongoDb = client.db(process.env.MONGODB_DB_NAME ?? "pizzahub");
    globalThis.__pizzaHubMongoPromise = client.connect().catch((err) => {
      globalThis.__pizzaHubMongoPromise = undefined;
      if (globalThis.__pizzaHubMongoClient === client) {
        globalThis.__pizzaHubMongoClient = undefined;
        globalThis.__pizzaHubMongoDb = undefined;
      }
      client.close().catch(() => undefined);
      throw err;
    });
  }
  return globalThis.__pizzaHubMongoDb;
}

/** Db facade delegating to the current client (see recovery note above). */
function getDb(): Db {
  return new Proxy({} as Db, {
    get(_target, prop) {
      const db = currentDb();
      const value = Reflect.get(db, prop, db);
      return typeof value === "function" ? value.bind(db) : value;
    },
    has(_target, prop) {
      return Reflect.has(currentDb(), prop);
    },
  });
}

const issuer = process.env.AUTH_JWT_ISSUER ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const audience = process.env.AUTH_JWT_AUDIENCE ?? "pizzahub-api";
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  database: mongodbAdapter(getDb(), {
    // Plural collection names: users, sessions, accounts, ... (assignment: `users`)
    usePlural: true,
    transaction: false,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : undefined,
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
      businessName: { type: "string", required: false, input: true },
      location: { type: "string", required: false, input: true },
      description: { type: "string", required: false, input: true },
      phone: { type: "string", required: false, input: true },
      restaurantLogo: { type: "string", required: false, input: true },
      coverImage: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public registration can NEVER create an admin; ignore privileged fields.
          const role = user.role === "vendor" ? "vendor" : "customer";
          return {
            data: {
              ...user,
              role,
              isBlocked: false,
              subscriptionPlan: "free",
              subscriptionExpiresAt: null,
            },
          };
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const body = ctx.body as { password?: string; role?: string } | undefined;
        const password = body?.password ?? "";
        if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be at least 6 characters and include one uppercase and one lowercase letter.",
          });
        }
        if (body?.role === "admin") {
          throw new APIError("BAD_REQUEST", { message: "Admin accounts cannot be registered publicly." });
        }
      }
    }),
  },
  plugins: [
    jwt({
      jwt: { issuer, audience, expirationTime: "15m" },
      jwks: { keyPairConfig: { alg: "EdDSA", crv: "Ed25519" } },
    }),
    nextCookies(),
  ],
});
