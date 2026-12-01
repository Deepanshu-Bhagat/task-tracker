import { apiRequest } from "@/services/api-client";

export function getTasks(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiRequest(`/tasks${query}`);
}

export function createTask(task) {
  return apiRequest("/tasks", { method: "POST", body: task });
}

export function updateTaskStatus(id, status) {
  return apiRequest(`/tasks/${id}`, { method: "PATCH", body: { status } });
}

export function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, { method: "DELETE" });
}
