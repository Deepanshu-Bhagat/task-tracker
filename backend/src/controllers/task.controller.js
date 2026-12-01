import * as taskService from "../services/task.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { validate } from "../utils/validate.js";
import {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdParamsSchema,
  updateTaskStatusSchema,
} from "../validations/task.validation.js";

export async function getTasks(req, res) {
  const { status } = validate(listTasksQuerySchema, req.query);
  const tasks = await taskService.listTasks(status);
  res.json(new ApiResponse(tasks, "Tasks fetched successfully"));
}

export async function createTask(req, res) {
  const data = validate(createTaskSchema, req.body ?? {});
  const task = await taskService.createTask(data);
  res.status(201).json(new ApiResponse(task, "Task created successfully"));
}

export async function updateTaskStatus(req, res) {
  const { id } = validate(taskIdParamsSchema, req.params);
  const { status } = validate(updateTaskStatusSchema, req.body ?? {});
  const task = await taskService.updateTaskStatus(id, status);
  res.json(new ApiResponse(task, "Task status updated successfully"));
}

export async function deleteTask(req, res) {
  const { id } = validate(taskIdParamsSchema, req.params);
  const task = await taskService.deleteTask(id);
  res.json(new ApiResponse(task, "Task deleted successfully"));
}
