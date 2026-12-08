import { createHmac, timingSafeEqual } from "crypto";
import { createError } from "../error.js";

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

const getSecret = () => {
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) {
    throw createError(503, "AUTH_SECRET must be set to at least 32 characters");
  }
  return process.env.AUTH_SECRET;
};

export const createToken = (user) => {
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
  });
  const signature = createHmac("sha256", getSecret())
    .update(`${header}.${payload}`)
    .digest("base64url");

  return `${header}.${payload}.${signature}`;
};

export const verifyToken = (token) => {
  const parts = token.split(".");
  if (parts.length !== 3) throw createError(401, "Invalid or expired session");

  const [header, payload, signature] = parts;
  const expected = createHmac("sha256", getSecret())
    .update(`${header}.${payload}`)
    .digest();
  const actual = Buffer.from(signature, "base64url");

  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw createError(401, "Invalid or expired session");
  }

  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (
      claims.exp <= Math.floor(Date.now() / 1000) ||
      !claims.sub ||
      !["admin", "user"].includes(claims.role)
    ) {
      throw createError(401, "Invalid or expired session");
    }
    return claims;
  } catch (error) {
    if (error.status) throw error;
    throw createError(401, "Invalid or expired session");
  }
};
