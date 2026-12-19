import { createApp } from "./app.js";
import { createPool } from "./db.js";

const port = process.env.PORT || 4000;
const pool = createPool();

// Without this, a dropped database connection would stop the whole server.
pool.on("error", (error) => console.error("Database connection lost:", error.message));

createApp(pool).listen(port, (error) => {
  if (error) throw error;
  console.log(`API running on http://localhost:${port}`);
});
