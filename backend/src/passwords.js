import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const OPTIONS = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

// Left out: letters and digits that are easy to confuse, such as O and 0.
const TEMPORARY_ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const hashPassword = async (password) => {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH, OPTIONS);
  return `${salt.toString("base64")}:${key.toString("base64")}`;
};

export const verifyPassword = async (password, stored) => {
  const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "base64"));
  const candidate = await scryptAsync(password, salt, KEY_LENGTH, OPTIONS);
  return timingSafeEqual(candidate, key);
};

export const generateTemporaryPassword = () =>
  Array.from(
    { length: 12 },
    () => TEMPORARY_ALPHABET[randomInt(TEMPORARY_ALPHABET.length)]
  ).join("");
