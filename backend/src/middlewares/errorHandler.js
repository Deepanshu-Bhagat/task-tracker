import { ApiError } from "../utils/ApiError.js";

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Express 5 forwards errors thrown in async handlers here automatically.
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode ?? err.status ?? 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    // Hide internal error details from clients.
    message: statusCode < 500 ? err.message : "Internal server error",
    ...(err.errors && { errors: err.errors }),
  });
}
