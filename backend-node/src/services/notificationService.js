import { db, loadDb, mutate } from "../lib/db.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { id, json, nowIso, readJson } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

function createNotification(channel, body) {
  return mutate((store) => {
    const item = {
      id: id("notification"),
      channel,
      to: body.to || body.email || body.phone || "",
      template: body.template || "generic",
      payload: body.payload || body,
      status: "queued",
      provider: process.env.NOTIFICATION_PROVIDER || "mock",
      createdAt: nowIso(),
    };
    store.notifications.push(item);
    return item;
  });
}

route("GET", "/notifications", async (_req, res) => {
  json(res, 200, db().notifications);
});

route("POST", "/notifications/email", async (req, res) => {
  json(res, 202, createNotification("email", await readJson(req)));
});

route("POST", "/notifications/sms", async (req, res) => {
  json(res, 202, createNotification("sms", await readJson(req)));
});

route("POST", "/notifications/zalo", async (req, res) => {
  json(res, 202, createNotification("zalo", await readJson(req)));
});

listenService({
  name: "notification-service",
  port: Number(process.env.NOTIFICATION_SERVICE_PORT || 8017),
  host: process.env.NOTIFICATION_SERVICE_HOST || "127.0.0.1",
  routes,
});
