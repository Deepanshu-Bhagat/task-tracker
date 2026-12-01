import { desc, eq } from "drizzle-orm";

import { db } from "../config/database.js";
import { tasks } from "../db/schema/tasks.js";
import { ApiError } from "../utils/ApiError.js";

export function listTasks(status) {
  return db
    .select()
    .from(tasks)
    .where(status ? eq(tasks.status, status) : undefined)
    .orderBy(desc(tasks.createdAt), desc(tasks.id));
}

export async function createTask(data) {
  const [task] = await db.insert(tasks).values(data).returning();
  return task;
}

export async function updateTaskStatus(id, status) {
  const [task] = await db.update(tasks).set({ status }).where(eq(tasks.id, id)).returning();

  if (!task) {
    throw new ApiError(404, "Task not found");
  }
  return task;
}

export async function deleteTask(id) {
  const [task] = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }
  return task;
}
