import cookieParser from "cookie-parser";
import express from "express";
import { HttpError } from "./httpError.js";
import { authRoutes } from "./routes/auth.js";
import { documentRoutes } from "./routes/documents.js";
import { teamRoutes } from "./routes/team.js";
import { loadUser } from "./sessions.js";

export const createApp = (pool) => {
  const app = express();
  app.disable("x-powered-by");
  // Vercel passes on the visitor's address, which is needed to count attempts.
  if (process.env.VERCEL) app.set("trust proxy", 1);
  // Room for a long invoice, or for many moved over from the browser at once.
  app.use("/api/documents", express.json({ limit: "4mb" }));
  app.use(express.json());
  app.use(cookieParser());

  app.get("/api/health", async (req, res) => {
    await pool.query("select 1");
    res.json({ status: "ok" });
  });

  app.use("/api", loadUser(pool));
  app.use("/api/auth", authRoutes(pool));
  app.use("/api/team", teamRoutes(pool));
  app.use("/api/documents", documentRoutes(pool));

  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use((error, req, res, next) => {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message, field: error.field });
    } else if (error.type === "entity.parse.failed") {
      res.status(400).json({ error: "The request is not valid JSON" });
    } else if (error.type === "entity.too.large") {
      res.status(413).json({ error: "That is too much to save at once" });
    } else {
      console.error(error);
      res.status(500).json({ error: "Something went wrong. Please try again." });
    }
  });

  return app;
};
