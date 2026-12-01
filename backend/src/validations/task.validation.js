import { z } from "zod";

import { TASK_PRIORITIES, TASK_STATUSES } from "../db/schema/tasks.js";

const status = z.enum(TASK_STATUSES, { error: `Status must be one of: ${TASK_STATUSES.join(", ")}` });
const priority = z.enum(TASK_PRIORITIES, { error: `Priority must be one of: ${TASK_PRIORITIES.join(", ")}` });

export const createTaskSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(100, "Title must be at most 100 characters"),
  // Empty or missing descriptions are stored as null.
  description: z
    .string({ error: "Description must be text" })
    .trim()
    .nullish()
    .transform((value) => value || null),
  status: status.optional(),
  priority: priority.optional(),
});

export const updateTaskStatusSchema = z.object({ status });

export const listTasksQuerySchema = z.object({ status: status.optional() });

export const taskIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: "Task ID must be a positive integer" })
    .int("Task ID must be a positive integer")
    .positive("Task ID must be a positive integer")
    .max(2_147_483_647, "Task ID is out of range"),
});
