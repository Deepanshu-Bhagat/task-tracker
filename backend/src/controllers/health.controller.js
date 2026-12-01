import { pool } from "../config/database.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export async function getHealth(_req, res) {
  try {
    await pool.query("SELECT 1");
  } catch {
    throw new ApiError(503, "Database unavailable");
  }

  res.status(200).json(new ApiResponse(200, { status: "ok" }, "Service is healthy"));
}
