import http from "node:http";
import { bearerUser } from "./authUtils.js";
import { config } from "../config/config.js";
import { db } from "./db.js";
import { error, json } from "./utils.js";

export function createRouter() {
  const routes = [];

  function route(method, pattern, handler, { auth = true } = {}) {
    const names = [];
    const regex = new RegExp(
      `^${pattern
        .replace(/\/$/, "")
        .replace(/:[^/]+/g, (part) => {
          names.push(part.slice(1));
          return "([^/]+)";
        })}/?$`,
    );
    routes.push({ method, regex, names, handler, auth });
  }

  return { routes, route };
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin || config.corsOrigins.includes(origin) || config.env === "development") {
    res.setHeader("Access-Control-Allow-Origin", origin || "*");
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type");
}

function gatewayUser(req) {
  const id = req.headers["x-user-id"];
  if (!id) return null;
  return {
    id: String(id),
    email: String(req.headers["x-user-email"] || ""),
    name: String(req.headers["x-user-name"] || ""),
    role: String(req.headers["x-user-role"] || "teacher"),
  };
}

export function listenService({ name, port, host = config.host, routes, beforeRoute }) {
  const server = http.createServer(async (rawReq, res) => {
    applyCors(rawReq, res);
    if (rawReq.method === "OPTIONS") return res.end();

    const url = new URL(rawReq.url, `http://${rawReq.headers.host || "localhost"}`);
    const pathname = url.pathname.replace(/^\/api\/v1/, "").replace(/^\/api(?!\/health)/, "") || "/";
    const req = Object.assign(rawReq, { url, pathname });

    if (pathname === "/health" || pathname === "/api/health") {
      return json(res, 200, { status: "ok", service: name, env: config.env });
    }

    if (beforeRoute) {
      const handled = await beforeRoute(req, res);
      if (handled) return;
    }

    const matched = routes.find((item) => item.method === rawReq.method && item.regex.test(pathname));
    if (!matched) return error(res, 404, `Route not found: ${rawReq.method} ${pathname}`);

    const match = pathname.match(matched.regex);
    const params = Object.fromEntries(matched.names.map((paramName, index) => [paramName, decodeURIComponent(match[index + 1])]));
    const store = db();
    const user = matched.auth ? gatewayUser(rawReq) || bearerUser(rawReq, store) : null;
    if (matched.auth && !user) return error(res, 401, "Unauthorized");

    try {
      await matched.handler(req, res, params, user);
    } catch (err) {
      console.error(`[${name}]`, err);
      error(res, err.status || 500, err.message || "Internal server error");
    }
  });

  server.listen(port, host, () => {
    console.log(`${name} listening on http://${host}:${port}`);
  });

  return server;
}
