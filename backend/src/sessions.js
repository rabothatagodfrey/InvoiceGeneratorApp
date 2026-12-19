import { createHash, randomBytes } from "node:crypto";
import { HttpError } from "./httpError.js";

const COOKIE_NAME = "session";
const LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export const USER_WITH_ACCOUNT = `
  select u.id, u.role, u.email, u.username, u.password_hash,
         u.must_change_password, a.id as account_id, a.type as account_type,
         a.company_name, a.registration_number, a.owner_name, a.slug
    from users u join accounts a on a.id = u.account_id`;

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  // Online the site is always on https, and only there.
  secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === "production",
  path: "/",
});

export const startSession = async (db, res, userId) => {
  const token = randomBytes(32).toString("base64url");
  await db.query("delete from sessions where expires_at < now()");
  await db.query(
    "insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)",
    [hashToken(token), userId, new Date(Date.now() + LIFETIME_MS)]
  );
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: LIFETIME_MS });
};

export const endSession = async (db, req, res) => {
  const token = req.cookies[COOKIE_NAME];
  if (token) {
    await db.query("delete from sessions where token_hash = $1", [hashToken(token)]);
  }
  res.clearCookie(COOKIE_NAME, cookieOptions());
};

export const endAllSessions = (db, userId) =>
  db.query("delete from sessions where user_id = $1", [userId]);

// Sets req.user to the signed-in user, or leaves it undefined.
export const loadUser = (pool) => async (req, res, next) => {
  const token = req.cookies[COOKIE_NAME];
  if (token) {
    const { rows } = await pool.query(
      `${USER_WITH_ACCOUNT}
         join sessions s on s.user_id = u.id
        where s.token_hash = $1 and s.expires_at > now()`,
      [hashToken(token)]
    );
    req.user = rows[0];
  }
  next();
};

export const requireUser = (req, res, next) => {
  if (!req.user) throw new HttpError(401, "Please sign in");
  next();
};

// For everything except choosing a new password: staff must replace their
// temporary password first.
export const requireReadyUser = (req, res, next) => {
  if (!req.user) throw new HttpError(401, "Please sign in");
  if (req.user.must_change_password) {
    throw new HttpError(403, "Choose your own password first");
  }
  next();
};

export const requireCompanyAdmin = (req, res, next) => {
  if (req.user.account_type !== "company" || req.user.role !== "admin") {
    throw new HttpError(403, "Only the company admin can do this");
  }
  next();
};

// The parts of a user that the frontend may see.
export const publicUser = (user) => ({
  login: user.email ?? user.username,
  role: user.role,
  mustChangePassword: user.must_change_password,
  account: {
    type: user.account_type,
    companyName: user.company_name,
    registrationNumber: user.registration_number,
    ownerName: user.owner_name,
    slug: user.slug,
  },
});
