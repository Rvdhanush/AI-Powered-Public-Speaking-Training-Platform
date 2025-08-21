import { defineConfig } from "drizzle-kit";

// For development, use a local database URL
const databaseUrl = process.env.DATABASE_URL || "postgresql://localhost:5432/speakcoach";

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
