import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

// Reuse one client per server instance, and fail fast instead of hanging for 30 seconds.
const globalForMongo = globalThis as unknown as { wedplanMongo?: MongoClient };

function createClient(): MongoClient {
  const created = new MongoClient(process.env.MONGODB_URI as string, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 5000,
  });
  return created;
}

const client = globalForMongo.wedplanMongo ?? createClient();
globalForMongo.wedplanMongo = client;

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
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: authBaseUrl,
  trustedOrigins: [authBaseUrl],

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  account: {
    accountLinking: {
      enabled: true,
      // Trust Google as an identity provider so verified Google sign-ins can
      // link to an existing email/password account with the same email.
      trustedProviders: ["google"],
      // Allow verified Google identities to link to existing email/password users
      // without a separate password confirmation. See the account-linking risk.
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