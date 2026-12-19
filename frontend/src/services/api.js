// Sends a request to the backend. Failures throw an Error whose message can be
// shown to the user, with `field` set when one form field caused it.
export const apiRequest = async (method, path, body) => {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;

  const error = new Error(
    data?.error || "Cannot reach the server. Check that the backend is running."
  );
  error.field = data?.field;
  throw error;
};
