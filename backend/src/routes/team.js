import { Router } from "express";
import { isUniqueViolation } from "../db.js";
import { HttpError } from "../httpError.js";
import { generateTemporaryPassword, hashPassword } from "../passwords.js";
import {
  endAllSessions,
  requireCompanyAdmin,
  requireReadyUser,
} from "../sessions.js";
import { requiredText } from "../validation.js";

const publicMember = (row) => ({
  id: row.id,
  login: row.email ?? row.username,
  role: row.role,
  mustChangePassword: row.must_change_password,
});

const MEMBER_COLUMNS = "id, email, username, role, must_change_password";

export const teamRoutes = (pool) => {
  const router = Router();
  router.use(requireReadyUser, requireCompanyAdmin);

  router.get("/", async (req, res) => {
    const { rows } = await pool.query(
      `select ${MEMBER_COLUMNS} from users where account_id = $1 order by id`,
      [req.user.account_id]
    );
    res.json({ members: rows.map(publicMember) });
  });

  router.post("/", async (req, res) => {
    const name = requiredText(req.body ?? {}, "username", "Username", 30).toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
      throw new HttpError(
        400,
        "Use only letters, numbers, dots, dashes and underscores",
        "username"
      );
    }
    const temporaryPassword = generateTemporaryPassword();
    const { rows } = await pool
      .query(
        `insert into users (account_id, role, username, password_hash, must_change_password)
         values ($1, 'staff', $2, $3, true) returning ${MEMBER_COLUMNS}`,
        [
          req.user.account_id,
          `${name}@${req.user.slug}`,
          await hashPassword(temporaryPassword),
        ]
      )
      .catch((error) => {
        if (isUniqueViolation(error, "users_username_key")) {
          throw new HttpError(409, "This username is already taken", "username");
        }
        throw error;
      });
    res.status(201).json({ member: publicMember(rows[0]), temporaryPassword });
  });

  // Staff only: owners change their own password instead.
  router.post("/:id/reset-password", async (req, res) => {
    const temporaryPassword = generateTemporaryPassword();
    const id = /^\d{1,18}$/.test(req.params.id) ? req.params.id : null;
    const { rows } = await pool.query(
      `update users set password_hash = $1, must_change_password = true
        where id = $2 and account_id = $3 and role = 'staff'
        returning ${MEMBER_COLUMNS}`,
      [await hashPassword(temporaryPassword), id, req.user.account_id]
    );
    if (rows.length === 0) throw new HttpError(404, "Staff member not found");
    await endAllSessions(pool, rows[0].id);
    res.json({ member: publicMember(rows[0]), temporaryPassword });
  });

  return router;
};
