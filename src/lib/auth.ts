import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

// Keep one MongoDB client per server module instance. Avoid caching a possibly
// closed client on globalThis across Next.js module reloads.
if (!process.env.MONGODB_URI) {
  throw new Error("Missing required environment variable: MONGODB_URI");
}

const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret) {
  throw new Error("Missing required environment variable: BETTER_AUTH_SECRET");
}

const client = new MongoClient(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  maxPoolSize: 5,
  minPoolSize: 0,
});

// Establish the connection before Better Auth starts handling requests.
await client.connect();

const db = client.db(process.env.DB_NAME ?? "wedplan");

const googleEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);

const authBaseUrl = process.env.BETTER_AUTH_URL;
if (!authBaseUrl) {
  throw new Error("Missing required environment variable: BETTER_AUTH_URL");
}

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: authSecret,
  baseURL: authBaseUrl,
  trustedOrigins: [authBaseUrl],

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  // Enforce the password policy on the server, not only in the signup UI.
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const passwordPaths = ["/sign-up/email", "/change-password", "/reset-password"];
      if (!passwordPaths.includes(ctx.path)) return;

      const body = ctx.body as
        | { password?: unknown; newPassword?: unknown }
        | undefined;
      const password =
        ctx.path === "/sign-up/email" ? body?.password : body?.newPassword;

      if (typeof password !== "string") return;

      if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must contain at least one uppercase and one lowercase letter.",
        });
      }
    }),
  },

  account: {
    accountLinking: {
      enabled: true,
      // Trust Google as an identity provider so verified Google sign-ins can
      // link to an existing email/password account with the same email.
      trustedProviders: ["google"],
      // Preserve the requested direct linking behavior without a password prompt.
      requireLocalEmailVerified: false,
    },
  },

  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : {},

  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: true },
      businessName: { type: "string", required: false, input: true },
      phone: { type: "string", required: false, input: true },
      city: { type: "string", required: false, input: true },
      bio: { type: "string", required: false, input: true },
      isBlocked: { type: "boolean", defaultValue: false, input: false },
      subscriptionPlan: { type: "string", defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public sign-up can only create customer or vendor, never admin.
          const role = (user as { role?: string }).role;
          const safeRole = role === "vendor" ? "vendor" : "customer";
          return { data: { ...user, role: safeRole } };
        },
      },
      update: {
        before: async (data) => {
          // Profile edits must never change the role.
          const { role: _ignored, ...rest } = data as { role?: string };
          return { data: rest };
        },
      },
    },
  },

  // Keep issuer and audience aligned with the API's JWT verification settings.
  plugins: [
    jwt({
      jwt: {
        issuer: authBaseUrl,
        audience: authBaseUrl,
      },
    }),
    nextCookies(),
  ],
});
