import { db, loadDb, mutate } from "../lib/db.js";
import { parseRubricText, toFrontendCriteria } from "../domain/rubricParser.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { error, id, json, nowIso, readJson, toNumber } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

route("GET", "/rubrics", async (_req, res) => json(res, 200, db().rubrics));

route("POST", "/rubrics", async (req, res) => {
  const body = await readJson(req);
  const rubric = mutate((store) => {
    const item = {
      id: id("rubric"),
      title: body.title,
      subject: body.subject || "Toan",
      grade: toNumber(body.grade, 10),
      criteria: body.criteria || [],
      totalScore: (body.criteria || []).reduce((sum, criterion) => sum + toNumber(criterion.maxScore), 0),
      createdAt: nowIso(),
    };
    store.rubrics.push(item);
    return item;
  });
  json(res, 201, rubric);
});

route("POST", "/rubrics/parse", async (req, res) => {
  const { text } = await readJson(req);
  const parsed = parseRubricText(text);
  json(res, 200, { criteria: toFrontendCriteria(parsed), confidence: "high", rawText: text });
});

route("GET", "/rubrics/:id", async (_req, res, params) => {
  const rubric = db().rubrics.find((item) => item.id === params.id);
  if (!rubric) return error(res, 404, "Rubric not found");
  json(res, 200, rubric);
});

route("PUT", "/rubrics/:id", async (req, res, params) => {
  const body = await readJson(req);
  const updated = mutate((store) => {
    const rubric = store.rubrics.find((item) => item.id === params.id);
    if (!rubric) return null;
    Object.assign(rubric, {
      title: body.title ?? rubric.title,
      subject: body.subject ?? rubric.subject,
      grade: body.grade !== undefined ? toNumber(body.grade, rubric.grade) : rubric.grade,
      criteria: body.criteria ?? rubric.criteria,
      updatedAt: nowIso(),
    });
    rubric.totalScore = (rubric.criteria || []).reduce((sum, criterion) => sum + toNumber(criterion.maxScore), 0);
    return rubric;
  });
  if (!updated) return error(res, 404, "Rubric not found");
  json(res, 200, updated);
});

route("DELETE", "/rubrics/:id", async (_req, res, params) => {
  const ok = mutate((store) => {
    const index = store.rubrics.findIndex((item) => item.id === params.id);
    if (index < 0) return false;
    store.rubrics.splice(index, 1);
    store.exams.forEach((exam) => {
      if (exam.rubricId === params.id) exam.rubricId = "";
    });
    return true;
  });
  if (!ok) return error(res, 404, "Rubric not found");
  json(res, 204, {});
});

listenService({
  name: "rubric-service",
  port: Number(process.env.RUBRIC_SERVICE_PORT || 8013),
  host: process.env.RUBRIC_SERVICE_HOST || "127.0.0.1",
  routes,
});
