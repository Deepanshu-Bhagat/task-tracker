import { z } from "zod";

import { ApiError } from "./ApiError.js";

// Parses input with a zod schema. On failure, throws a 400 with per-field messages.
export function validate(schema, data) {
  const result = schema.safeParse(data);

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    throw new ApiError(400, result.error.issues[0].message, fieldErrors);
  }

  return result.data;
}
