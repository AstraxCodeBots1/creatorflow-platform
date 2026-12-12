import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// DATABASE_URL est lu depuis .env en local, ou depuis les variables Vercel / Neon en production.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
  },
});
