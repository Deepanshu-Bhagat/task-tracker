import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

import { env } from "./env.js";

export const pool = new pg.Pool({ connectionString: env.DATABASE_URL });

// Without this listener, a dropped idle connection (e.g. database restart) would crash the process.
pool.on("error", (error) => console.error("PostgreSQL pool error:", error.message));

export const db = drizzle({ client: pool });
