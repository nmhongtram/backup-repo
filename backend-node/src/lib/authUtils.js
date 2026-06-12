import crypto from "node:crypto";
import { config } from "../config/config.js";

function b64url(input) {
  return Buffer.from(input).toString("base64url");
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [, salt, expected] = String(stored).split(":");
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(expected, "hex"), actual);
}

export function signJwt(payload, ttlSeconds = config.accessTokenTtlSeconds) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = { ...payload, iat: now, exp: now + ttlSeconds };
  const body = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(fullPayload))}`;
  const signature = crypto.createHmac("sha256", config.jwtSecret).update(body).digest("base64url");
  return `${body}.${signature}`;
}

export function verifyJwt(token) {
  const [header, payload, signature] = String(token || "").split(".");
  if (!header || !payload || !signature) return null;
  const body = `${header}.${payload}`;
  const expected = crypto.createHmac("sha256", config.jwtSecret).update(body).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
  return decoded;
}

export function bearerUser(req, store) {
  const auth = req.headers.authorization || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  return tokenUser(match[1], store);
}

export function tokenUser(token, store) {
  const decoded = verifyJwt(token);
  if (!decoded?.sub) return null;
  return store.users.find((user) => user.id === decoded.sub && !user.deletedAt) || null;
}

export function requestUser(req, store) {
  const headerUser = bearerUser(req, store);
  if (headerUser) return headerUser;
  const queryToken = req.url?.searchParams?.get("accessToken");
  return queryToken ? tokenUser(queryToken, store) : null;
}

export function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };
}
