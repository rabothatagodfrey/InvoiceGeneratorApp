// Creates the database if it is missing, then creates the tables.
import pg from "pg";
import { applySchema, createPool } from "./db.js";

const createDatabaseIfMissing = async (name) => {
  const client = new pg.Client({ database: "postgres" });
  await client.connect();
  try {
    const { rowCount } = await client.query(
      "select 1 from pg_database where datname = $1",
      [name]
    );
    if (rowCount === 0) {
      await client.query(`create database ${pg.escapeIdentifier(name)}`);
      console.log(`Created database ${name}`);
    }
  } finally {
    await client.end();
  }
};

try {
  if (process.env.VERCEL && !process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is missing. Connect a Postgres database to this Vercel project, then redeploy."
    );
  }
  // With DATABASE_URL the host has already created the database.
  if (!process.env.DATABASE_URL) {
    await createDatabaseIfMissing(process.env.PGDATABASE);
    if (process.env.TEST_PGDATABASE) {
      await createDatabaseIfMissing(process.env.TEST_PGDATABASE);
    }
  }
  const pool = createPool();
  await applySchema(pool);
  await pool.end();
  console.log("Database is ready");
} catch (error) {
  console.error(`Database setup failed: ${error.message}`);
  process.exitCode = 1;
}
