import "dotenv/config";
import { defineConfig } from "drizzle-kit";

/**
 * Environment-aware Drizzle config.
 *
 * Locally it falls back to the sandbox Postgres instance; in CI and on your
 * host (Vercel / Render / Railway) it uses the DATABASE_URL you configure, e.g.
 * the Supabase or Neon connection string.
 */
const databaseUrl =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: databaseUrl },
  verbose: true,
  strict: false,
});
