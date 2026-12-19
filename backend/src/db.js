import { readFile } from "node:fs/promises";
import pg from "pg";

// Connection details come from the PG* settings in .env, or from DATABASE_URL
// when a host provides one.
export const createPool = (overrides = {}) =>
  new pg.Pool({
    ...(process.env.DATABASE_URL && {
      connectionString: process.env.DATABASE_URL,
    }),
    ...overrides,
  });

export const applySchema = async (pool) => {
  const schema = await readFile(
    new URL("../db/schema.sql", import.meta.url),
    "utf8"
  );
  await pool.query(schema);
};

// Runs work inside a transaction, and undoes all of it if any step fails.
export const withTransaction = async (pool, work) => {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
};

export const isUniqueViolation = (error, constraint) =>
  error.code === "23505" && error.constraint === constraint;
