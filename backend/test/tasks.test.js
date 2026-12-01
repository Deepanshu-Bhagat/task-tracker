import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, describe, test } from "node:test";

import { eq, inArray } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";

import app from "../src/app.js";
import { db, pool } from "../src/config/database.js";
import { tasks } from "../src/db/schema/tasks.js";

// Runs against the real app and the database in DATABASE_URL.
// Every row a test creates is removed afterwards.
let server;
let baseUrl;
const createdIds = [];

before(async () => {
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1/tasks`;
});

after(async () => {
  if (createdIds.length) {
    await db.delete(tasks).where(inArray(tasks.id, createdIds));
  }
  server.close();
  await pool.end();
});

function request(path, method, body) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/v1/tasks", () => {
  test("rejects a missing or too-long title with a 400 validation error", async () => {
    const longTitle = "a".repeat(101);

    for (const [body, message] of [
      [{ description: "No title" }, "Title is required"],
      [{ title: longTitle }, "Title must be at most 100 characters"],
    ]) {
      const response = await request("", "POST", body);
      const payload = await response.json();

      assert.equal(response.status, 400);
      assert.equal(payload.success, false);
      assert.equal(payload.statusCode, 400);
      assert.equal(payload.message, message);
      assert.deepEqual(payload.errors.title, [message]);
    }

    const saved = await db.select().from(tasks).where(eq(tasks.title, longTitle));
    assert.equal(saved.length, 0, "invalid task must not be saved");
  });
});

describe("PATCH /api/v1/tasks/:id", () => {
  test("updates the status and persists it", async () => {
    const [task] = await db.insert(tasks).values({ title: "Status update test" }).returning();
    createdIds.push(task.id);
    assert.equal(task.status, "TODO");

    const response = await request(`/${task.id}`, "PATCH", { status: "DONE" });
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.success, true);
    assert.equal(payload.statusCode, 200);
    assert.equal(payload.data.id, task.id);
    assert.equal(payload.data.status, "DONE");

    const [saved] = await db.select().from(tasks).where(eq(tasks.id, task.id));
    assert.equal(saved.status, "DONE");
  });
});
