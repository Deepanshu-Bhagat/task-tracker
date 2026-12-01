import app from "./app.js";
import { pool } from "./config/database.js";
import { env } from "./config/env.js";

// Fail fast if the database is unreachable.
await pool.query("SELECT 1");

const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});

// Finish in-flight requests and close database connections before exiting.
function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
