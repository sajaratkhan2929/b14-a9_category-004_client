const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!configuredApiUrl && process.env.NODE_ENV === "production") {
  throw new Error("Missing required environment variable: NEXT_PUBLIC_API_URL");
}

export const API_URL = (configuredApiUrl || "http://localhost:5000").replace(/\/+$/, "");
