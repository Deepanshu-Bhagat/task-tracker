const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

// Calls the backend and returns `data` from its { success, message, data } response.
// Failed requests throw an Error with the server's message and per-field `errors`.
export async function apiRequest(path, { body, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Unable to reach the server. Please check your connection and try again.");
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(payload?.message || "Something went wrong. Please try again.");
    error.errors = payload?.errors;
    throw error;
  }

  return payload?.data;
}
