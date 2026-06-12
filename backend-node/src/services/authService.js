import { bearerUser, publicUser, hashPassword, signJwt, verifyPassword } from "../lib/authUtils.js";
import { db, loadDb, mutate } from "../lib/db.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { error, id, json, nowIso, publicUrl, readJson } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

route("POST", "/auth/register", async (req, res) => {
  const body = await readJson(req);
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email.includes("@") || password.length < 6 || !body.name) {
    return error(res, 400, "Email, name and password >= 6 chars are required");
  }

  const created = mutate((store) => {
    if (store.users.some((user) => user.email === email && !user.deletedAt)) return null;
    const user = {
      id: id("user"),
      email,
      name: String(body.name).trim(),
      role: body.role === "student" ? "student" : "teacher",
      passwordHash: hashPassword(password),
      emailVerified: true,
      createdAt: nowIso(),
    };
    store.users.push(user);
    return user;
  });

  if (!created) return error(res, 409, "Email already exists");
  console.log(`[dev-email] Verify ${created.email}: ${publicUrl(req, `/auth/verify?token=dev-${created.id}`)}`);
  json(res, 201, { accessToken: signJwt({ sub: created.id, role: created.role }), user: publicUser(created) });
}, { auth: false });

route("POST", "/auth/login", async (req, res) => {
  const { email, password } = await readJson(req);
  const user = db().users.find((item) => item.email === String(email || "").toLowerCase() && !item.deletedAt);
  if (!user || !verifyPassword(String(password || ""), user.passwordHash)) return error(res, 401, "Invalid email or password");
  json(res, 200, { accessToken: signJwt({ sub: user.id, role: user.role }), user: publicUser(user) });
}, { auth: false });

route("GET", "/auth/me", async (_req, res, _params, user) => json(res, 200, publicUser(user)));
route("GET", "/auth/verify", async (req, res) => {
  const user = bearerUser(req, db());
  if (!user) return error(res, 401, "Unauthorized");
  json(res, 200, { user: publicUser(user) });
}, { auth: false });
route("POST", "/auth/logout", async (_req, res) => json(res, 200, { ok: true }));
route("POST", "/auth/refresh", async (_req, res, _params, user) => json(res, 200, { accessToken: signJwt({ sub: user.id, role: user.role }) }));

listenService({
  name: "auth-service",
  port: Number(process.env.AUTH_SERVICE_PORT || 8011),
  host: process.env.AUTH_SERVICE_HOST || "127.0.0.1",
  routes,
});
