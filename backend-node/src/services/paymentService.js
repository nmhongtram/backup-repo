import { db, loadDb, mutate } from "../lib/db.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { id, json, nowIso, readJson } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

const defaultPlans = [
  { id: "free", name: "Free MVP", price: 0, currency: "VND", limits: { submissionsPerMonth: 100 } },
  { id: "teacher-pro", name: "Teacher Pro", price: 199000, currency: "VND", limits: { submissionsPerMonth: 3000 } },
  { id: "school", name: "School", price: 0, currency: "VND", limits: { submissionsPerMonth: 50000 }, contactSales: true },
];

route("GET", "/payments/plans", async (_req, res) => {
  const customPlans = db().paymentPlans.filter((plan) => !plan.deletedAt);
  json(res, 200, customPlans.length ? customPlans : defaultPlans);
});

route("POST", "/payments/checkout", async (req, res, _params, user) => {
  const body = await readJson(req);
  const session = mutate((store) => {
    const item = {
      id: id("checkout"),
      userId: user.id,
      planId: body.planId || "teacher-pro",
      status: "mock_pending",
      provider: process.env.PAYMENT_PROVIDER || "mock",
      successUrl: body.successUrl || "",
      cancelUrl: body.cancelUrl || "",
      createdAt: nowIso(),
    };
    store.paymentSessions.push(item);
    return item;
  });
  json(res, 201, { ...session, checkoutUrl: `/payments/mock-checkout/${session.id}` });
});

route("POST", "/payments/webhook", async (req, res) => {
  const body = await readJson(req);
  mutate((store) => {
    const session = store.paymentSessions.find((item) => item.id === body.sessionId);
    if (session) {
      session.status = body.status || "paid";
      session.updatedAt = nowIso();
    }
  });
  json(res, 200, { received: true });
}, { auth: false });

listenService({
  name: "payment-service",
  port: Number(process.env.PAYMENT_SERVICE_PORT || 8018),
  host: process.env.PAYMENT_SERVICE_HOST || "127.0.0.1",
  routes,
});
