import { attachDatabasePool } from "@vercel/functions";
import { createApp } from "./app.js";
import { createPool } from "./db.js";

const port = process.env.PORT || 4000;
const pool = createPool();

// On Vercel, closes idle connections before the server is put to sleep.
if (process.env.VERCEL) attachDatabasePool(pool);

// Without this, a dropped database connection would stop the whole server.
pool.on("error", (error) => console.error("Database connection lost:", error.message));

// Stop here with a clear message rather than failing on every request.
const checkDatabase = async () => {
  if (!process.env.DATABASE_URL && !process.env.PGPASSWORD) {
    console.warn("PGPASSWORD is empty in backend/.env");
  }
  try {
    await pool.query("select 1 from users, documents, attempts limit 1");
  } catch (error) {
    console.error(`Cannot use the database: ${error.message}`);
    console.error(
      "Check the Postgres settings in backend/.env, run npm run db:setup, then start again."
    );
    process.exit(1);
  }
};

await checkDatabase();

createApp(pool).listen(port, (error) => {
  if (error) throw error;
  console.log(`API running on http://localhost:${port}`);
});
