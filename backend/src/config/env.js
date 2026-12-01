import { existsSync } from "node:fs";

import { z } from "zod";

// Load .env for local development. Variables already set in the environment take precedence.
if (existsSync(".env")) {
  process.loadEnvFile();
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.url(),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  process.exit(1);
}

export const env = result.data;
