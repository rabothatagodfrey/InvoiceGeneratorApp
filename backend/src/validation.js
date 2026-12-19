import { HttpError } from "./httpError.js";

export const requiredText = (body, field, label, maxLength = 200) => {
  const value = typeof body[field] === "string" ? body[field].trim() : "";
  if (!value) throw new HttpError(400, `${label} is required`, field);
  if (value.length > maxLength) {
    throw new HttpError(400, `${label} is too long`, field);
  }
  return value;
};

export const requiredEmail = (body, field, label) => {
  const email = requiredText(body, field, label, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, "Enter a valid email address", field);
  }
  return email;
};

export const requiredNewPassword = (body) => {
  const { password, confirmPassword } = body;
  if (typeof password !== "string" || password.length < 8) {
    throw new HttpError(400, "Use at least 8 characters", "password");
  }
  if (password.length > 200) {
    throw new HttpError(400, "Password is too long", "password");
  }
  if (password !== confirmPassword) {
    throw new HttpError(400, "The passwords do not match", "confirmPassword");
  }
  return password;
};
