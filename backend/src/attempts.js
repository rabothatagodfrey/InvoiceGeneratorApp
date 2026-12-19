import { rateLimit } from "express-rate-limit";
import { HttpError } from "./httpError.js";

const WINDOW = "15 minutes";

// Counts in the database, because a host may run several copies of the server
// and restart them at any time. `name` keeps the counts of each form apart.
const createStore = (pool, name) => {
  const toKey = (ip) => `${name}:${ip}`;
  return {
    increment: async (ip) => {
      await pool.query("delete from attempts where resets_at < now()");
      const { rows } = await pool.query(
        `insert into attempts (key, hits, resets_at)
         values ($1, 1, now() + $2::interval)
         on conflict (key) do update set hits = attempts.hits + 1
         returning hits, resets_at`,
        [toKey(ip), WINDOW]
      );
      return { totalHits: rows[0].hits, resetTime: rows[0].resets_at };
    },
    decrement: (ip) =>
      pool.query("update attempts set hits = hits - 1 where key = $1", [toKey(ip)]),
    resetKey: (ip) =>
      pool.query("delete from attempts where key = $1", [toKey(ip)]),
  };
};

export const limitAttempts = (pool, name, options) =>
  rateLimit({
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    store: createStore(pool, name),
    handler: () => {
      throw new HttpError(429, "Too many attempts. Please wait 15 minutes.");
    },
    ...options,
  });
