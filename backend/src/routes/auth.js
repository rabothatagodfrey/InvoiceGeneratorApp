import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { isUniqueViolation, withTransaction } from "../db.js";
import { HttpError } from "../httpError.js";
import { hashPassword, verifyPassword } from "../passwords.js";
import {
  endAllSessions,
  endSession,
  publicUser,
  requireUser,
  startSession,
  USER_WITH_ACCOUNT,
} from "../sessions.js";
import { findFreeSlug } from "../slugs.js";
import {
  requiredEmail,
  requiredNewPassword,
  requiredText,
} from "../validation.js";

const limitAttempts = (options) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    standardHeaders: true,
    legacyHeaders: false,
    handler: () => {
      throw new HttpError(429, "Too many attempts. Please wait 15 minutes.");
    },
    ...options,
  });

const readAccount = (body) => {
  if (body.accountType === "individual") return { type: "individual" };
  if (body.accountType !== "company") {
    throw new HttpError(400, "Choose individual or company", "accountType");
  }
  return {
    type: "company",
    companyName: requiredText(body, "companyName", "Company name"),
    registrationNumber: requiredText(
      body,
      "registrationNumber",
      "Registration number",
      50
    ),
    ownerName: requiredText(body, "ownerName", "Registered owner"),
  };
};

export const authRoutes = (pool) => {
  const router = Router();
  // Compared against when the login does not exist, so that a wrong login and
  // a wrong password take the same time to refuse.
  const unusedHash = hashPassword("unused");

  router.post("/signup", limitAttempts({ limit: 20 }), async (req, res) => {
    const body = req.body ?? {};
    const account = readAccount(body);
    const email = requiredEmail(body, "email", "Email address");
    const passwordHash = await hashPassword(requiredNewPassword(body));

    const user = await withTransaction(pool, async (db) => {
      const slug =
        account.type === "company"
          ? await findFreeSlug(db, account.companyName)
          : null;
      const created = await db.query(
        `insert into accounts (type, company_name, registration_number, owner_name, slug)
         values ($1, $2, $3, $4, $5) returning id`,
        [
          account.type,
          account.companyName,
          account.registrationNumber,
          account.ownerName,
          slug,
        ]
      );
      const inserted = await db.query(
        `insert into users (account_id, role, email, password_hash)
         values ($1, 'admin', $2, $3) returning id`,
        [created.rows[0].id, email, passwordHash]
      );
      const userId = inserted.rows[0].id;
      await startSession(db, res, userId);
      const { rows } = await db.query(`${USER_WITH_ACCOUNT} where u.id = $1`, [
        userId,
      ]);
      return rows[0];
    }).catch((error) => {
      res.removeHeader("Set-Cookie");
      if (isUniqueViolation(error, "users_email_key")) {
        throw new HttpError(409, "This email already has an account", "email");
      }
      throw error;
    });

    res.status(201).json({ user: publicUser(user) });
  });

  router.post(
    "/login",
    limitAttempts({ limit: 20, skipSuccessfulRequests: true }),
    async (req, res) => {
      const body = req.body ?? {};
      const login = requiredText(body, "login", "Email or username").toLowerCase();
      if (typeof body.password !== "string" || !body.password) {
        throw new HttpError(400, "Password is required", "password");
      }

      const { rows } = await pool.query(
        `${USER_WITH_ACCOUNT} where u.email = $1 or u.username = $1`,
        [login]
      );
      const user = rows[0];
      const matches = await verifyPassword(
        body.password,
        user?.password_hash ?? (await unusedHash)
      );
      if (!user || !matches) {
        throw new HttpError(401, "Wrong email, username or password");
      }

      await startSession(pool, res, user.id);
      res.json({ user: publicUser(user) });
    }
  );

  router.post("/logout", async (req, res) => {
    await endSession(pool, req, res);
    res.status(204).end();
  });

  router.get("/me", (req, res) => {
    res.json({ user: req.user ? publicUser(req.user) : null });
  });

  router.post(
    "/change-password",
    limitAttempts({ limit: 20, skipSuccessfulRequests: true }),
    requireUser,
    async (req, res) => {
      const body = req.body ?? {};
      const current =
        typeof body.currentPassword === "string" ? body.currentPassword : "";
      if (!(await verifyPassword(current, req.user.password_hash))) {
        throw new HttpError(400, "That is not your current password", "currentPassword");
      }
      const password = requiredNewPassword(body);
      if (password === current) {
        throw new HttpError(400, "Choose a different password", "password");
      }
      await pool.query(
        "update users set password_hash = $1, must_change_password = false where id = $2",
        [await hashPassword(password), req.user.id]
      );
      // Signs out every other device, then signs this one back in.
      await endAllSessions(pool, req.user.id);
      await startSession(pool, res, req.user.id);
      res.json({ user: publicUser({ ...req.user, must_change_password: false }) });
    }
  );

  return router;
};
