import http from "node:http";
import https from "node:https";
import { config } from "./config/config.js";
import { error, json } from "./lib/utils.js";

const gatewayPort = Number(process.env.GATEWAY_PORT || process.env.PORT || 8000);
const gatewayHost = process.env.GATEWAY_HOST || config.host;
const serviceUrls = {
  auth: process.env.AUTH_SERVICE_URL || "http://127.0.0.1:8011",
  user: process.env.USER_SERVICE_URL || "http://127.0.0.1:8012",
  rubric: process.env.RUBRIC_SERVICE_URL || "http://127.0.0.1:8013",
  submission: process.env.SUBMISSION_SERVICE_URL || "http://127.0.0.1:8014",
  grading: process.env.GRADING_SERVICE_URL || "http://127.0.0.1:8015",
  fileStorage: process.env.FILE_STORAGE_SERVICE_URL || "http://127.0.0.1:8016",
  notification: process.env.NOTIFICATION_SERVICE_URL || "http://127.0.0.1:8017",
  payment: process.env.PAYMENT_SERVICE_URL || "http://127.0.0.1:8018",
};
const maxRequestsPerMinute = Number(process.env.GATEWAY_RATE_LIMIT_PER_MINUTE || 240);
const buckets = new Map();

function logicalPath(pathname) {
  return pathname.replace(/^\/api\/v1/, "").replace(/^\/api(?!\/health)/, "") || "/";
}

function upstreamFor(pathname) {
  const routePath = logicalPath(pathname);
  if (routePath.startsWith("/auth")) return new URL(serviceUrls.auth);
  if (routePath.startsWith("/users") || routePath.startsWith("/classes") || routePath.startsWith("/students")) return new URL(serviceUrls.user);
  if (routePath.startsWith("/rubrics")) return new URL(serviceUrls.rubric);
  if (routePath === "/gradings/ai-regrade") return new URL(serviceUrls.submission);
  if (routePath.startsWith("/exams") || routePath.startsWith("/assessments") || routePath.startsWith("/submissions")) return new URL(serviceUrls.submission);
  if (routePath.startsWith("/uploads") || routePath.startsWith("/files")) return new URL(serviceUrls.fileStorage);
  if (
    routePath.startsWith("/gradings") ||
    routePath.startsWith("/grading-results") ||
    routePath.startsWith("/step-scores") ||
    routePath.startsWith("/gradebook") ||
    routePath.startsWith("/regrades")
  ) {
    return new URL(serviceUrls.grading);
  }
  if (routePath.startsWith("/notifications")) return new URL(serviceUrls.notification);
  if (routePath.startsWith("/payments")) return new URL(serviceUrls.payment);
  return null;
}

function rateLimitKey(req) {
  return req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";
}

function isRateLimited(req) {
  const key = rateLimitKey(req);
  const now = Date.now();
  const bucket = buckets.get(key) || { count: 0, resetAt: now + 60_000 };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + 60_000;
  }
  bucket.count += 1;
  buckets.set(key, bucket);
  return bucket.count > maxRequestsPerMinute;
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

function tokenFrom(req, requestUrl) {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1] || requestUrl.searchParams.get("accessToken") || "";
}

function isPublicRoute(method, pathname) {
  const routePath = logicalPath(pathname);
  if (routePath === "/health" || routePath === "/gateway/health") return true;
  if (method === "POST" && (routePath === "/auth/login" || routePath === "/auth/register")) return true;
  if (method === "GET" && routePath.startsWith("/uploads/")) return true;
  if (method === "POST" && routePath === "/payments/webhook") return true;
  return false;
}

function requestJson(url, { method = "GET", headers = {} } = {}) {
  const target = new URL(url);
  const client = target.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = client.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port,
        method,
        path: `${target.pathname}${target.search}`,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          const body = text ? JSON.parse(text) : {};
          resolve({ statusCode: res.statusCode || 500, body });
        });
      },
    );
    req.on("error", reject);
    req.end();
  });
}

async function verifyRequestUser(req, requestUrl) {
  const token = tokenFrom(req, requestUrl);
  if (!token) return null;
  const result = await requestJson(`${serviceUrls.auth}/auth/verify`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return result.statusCode === 200 ? result.body.user : null;
}

function internalHeaders(req, user) {
  const headers = { ...req.headers };
  // Preserve the client-facing origin so downstream services build gateway-facing
  // public URLs (e.g. uploaded image links) instead of pointing at internal ports.
  headers["x-forwarded-host"] = req.headers["x-forwarded-host"] || req.headers.host || "";
  headers["x-forwarded-proto"] = req.headers["x-forwarded-proto"] || "http";
  delete headers.host;
  delete headers["x-user-id"];
  delete headers["x-user-email"];
  delete headers["x-user-name"];
  delete headers["x-user-role"];
  if (user) {
    headers["x-user-id"] = user.id;
    headers["x-user-email"] = user.email || "";
    headers["x-user-name"] = user.name || "";
    headers["x-user-role"] = user.role || "teacher";
  }
  return headers;
}

function proxyRequest(req, res, requestUrl, user) {
  const upstream = upstreamFor(requestUrl.pathname);
  if (!upstream) return error(res, 404, `No upstream for ${requestUrl.pathname}`);

  const client = upstream.protocol === "https:" ? https : http;
  const headers = { ...internalHeaders(req, user), host: upstream.host };
  const options = {
    protocol: upstream.protocol,
    hostname: upstream.hostname,
    port: upstream.port,
    method: req.method,
    path: `${requestUrl.pathname}${requestUrl.search}`,
    headers,
  };

  const upstreamReq = client.request(options, (upstreamRes) => {
    res.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers);
    upstreamRes.pipe(res);
  });

  upstreamReq.on("error", (err) => {
    if (!res.headersSent) {
      json(res, 502, { message: "Upstream service unavailable", upstream: upstream.href, error: err.message });
    } else {
      res.destroy(err);
    }
  });

  req.pipe(upstreamReq);
}

async function aggregateBootstrap(req, res, user) {
  const headers = internalHeaders(req, user);
  const [me, classes, exams, rubrics] = await Promise.all([
    requestJson(`${serviceUrls.auth}/auth/me`, { headers }),
    requestJson(`${serviceUrls.user}/classes`, { headers }),
    requestJson(`${serviceUrls.submission}/exams`, { headers }),
    requestJson(`${serviceUrls.rubric}/rubrics`, { headers }),
  ]);
  json(res, 200, {
    user: me.body,
    classes: classes.body,
    exams: exams.body,
    rubrics: rubrics.body,
  });
}

const server = http.createServer(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") return res.end();

  const requestUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (requestUrl.pathname === "/gateway/health" || requestUrl.pathname === "/health" || requestUrl.pathname === "/api/health") {
    return json(res, 200, {
      status: "ok",
      gateway: "api-gateway",
      auth: "jwt-via-auth-service",
      rateLimitPerMinute: maxRequestsPerMinute,
      upstreams: serviceUrls,
    });
  }
  if (isRateLimited(req)) return json(res, 429, { message: "Too many requests" });

  let user = null;
  if (!isPublicRoute(req.method || "GET", requestUrl.pathname)) {
    try {
      user = await verifyRequestUser(req, requestUrl);
    } catch (err) {
      return json(res, 502, { message: "Auth service unavailable", error: err.message });
    }
    if (!user) return json(res, 401, { message: "Unauthorized" });
  }

  if (logicalPath(requestUrl.pathname) === "/me/bootstrap" && req.method === "GET") {
    return aggregateBootstrap(req, res, user);
  }

  proxyRequest(req, res, requestUrl, user);
});

server.listen(gatewayPort, gatewayHost, () => {
  console.log(`API gateway listening on http://${gatewayHost}:${gatewayPort}`);
  console.log(`Microservice upstreams: ${JSON.stringify(serviceUrls)}`);
});
