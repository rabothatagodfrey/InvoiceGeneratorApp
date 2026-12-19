import { applySchema, createPool } from "../src/db.js";
import { createApp } from "../src/app.js";

// Starts the API on a free port with an empty test database.
export const startTestServer = async () => {
  const database = process.env.TEST_PGDATABASE;
  if (!database || database === process.env.PGDATABASE) {
    throw new Error("Set TEST_PGDATABASE to a separate database: tests empty it");
  }
  const pool = createPool({ connectionString: undefined, database });
  await applySchema(pool);
  await pool.query("truncate attempts, accounts cascade");
  const server = createApp(pool).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://localhost:${server.address().port}/api`;

  // A browser-like client that keeps its own session cookie.
  const createClient = () => {
    let cookie = "";
    const request = async (method, path, body) => {
      const response = await fetch(baseUrl + path, {
        method,
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: body && JSON.stringify(body),
      });
      const setCookie = response.headers.get("set-cookie");
      if (setCookie) cookie = setCookie.split(";")[0];
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : null };
    };
    return {
      get: (path) => request("GET", path),
      post: (path, body) => request("POST", path, body),
      put: (path, body) => request("PUT", path, body),
      delete: (path) => request("DELETE", path),
    };
  };

  const stop = async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  };

  return { createClient, pool, stop };
};

export const company = (overrides) => ({
  accountType: "company",
  companyName: "Example Trading (Pty) Ltd",
  registrationNumber: "2026/123456/07",
  ownerName: "Test Owner",
  email: "owner@example.com",
  password: "correct horse",
  confirmPassword: "correct horse",
  ...overrides,
});

export const individual = (overrides) => ({
  accountType: "individual",
  email: "vendor@example.com",
  password: "correct horse",
  confirmPassword: "correct horse",
  ...overrides,
});
