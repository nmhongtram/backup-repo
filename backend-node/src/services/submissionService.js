import { db, loadDb, mutate, serviceDb } from "../lib/db.js";
import { examDto, requireOwnership, submissionDto } from "../domain/domainDtos.js";
import { parseMultipart } from "../lib/multipart.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { enqueueSubmissionProcessing, getSubmissionStatus, subscribeToSubmission } from "../domain/submissionProcessor.js";
import { error, id, json, nowIso, readJson, toNumber } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

function compositeStore() {
  const submissionStore = db();
  const userStore = serviceDb("user");
  const rubricStore = serviceDb("rubric");
  const gradingStore = serviceDb("grading");
  return {
    ...submissionStore,
    classes: userStore.classes,
    students: userStore.students,
    enrollments: userStore.enrollments,
    rubrics: rubricStore.rubrics,
    gradings: gradingStore.gradings,
  };
}

function ownedClassIds(user) {
  return new Set(serviceDb("user").classes.filter((klass) => requireOwnership(user, klass)).map((klass) => klass.id));
}

route("GET", "/exams", async (req, res, _params, user) => {
  const classId = req.url.searchParams.get("classId") || req.url.searchParams.get("class_id");
  const ids = ownedClassIds(user);
  const store = compositeStore();
  const items = db().exams.filter((exam) => !exam.deletedAt && (exam.class_ids || [exam.classId]).some((idValue) => ids.has(idValue)));
  json(res, 200, items.filter((exam) => !classId || (exam.class_ids || [exam.classId]).includes(classId)).map((exam) => examDto(store, exam)));
});

route("GET", "/assessments", async (req, res, params, user) => {
  const handler = routes.find((item) => item.method === "GET" && item.regex.test("/exams"))?.handler;
  return handler(req, res, params, user);
});

route("POST", "/exams", async (req, res, _params, user) => {
  const body = await readJson(req);
  const classIds = body.class_ids || body.classIds || [body.classId].filter(Boolean);
  const created = mutate((store) => {
    const userStore = serviceDb("user");
    if (!classIds.length || !classIds.every((classId) => requireOwnership(user, userStore.classes.find((klass) => klass.id === classId)))) {
      return null;
    }
    const item = {
      id: id("exam"),
      title: body.title || body.name,
      name: body.name || body.title,
      classId: classIds[0],
      class_ids: classIds,
      rubricId: body.rubricId || "",
      maxScore: toNumber(body.maxScore ?? body.total_score, 10),
      total_score: toNumber(body.total_score ?? body.maxScore, 10),
      duration: toNumber(body.duration, 45),
      date: body.date || new Date().toISOString().slice(0, 10),
      status: body.status || "draft",
      createdAt: nowIso(),
    };
    store.exams.push(item);
    return examDto(compositeStore(), item);
  });
  if (!created) return error(res, 403, "Class is not accessible");
  json(res, 201, created);
});

route("POST", "/assessments", async (req, res, params, user) => {
  const handler = routes.find((item) => item.method === "POST" && item.regex.test("/exams"))?.handler;
  return handler(req, res, params, user);
});

route("GET", "/exams/:id", async (_req, res, params, user) => {
  const store = compositeStore();
  const exam = db().exams.find((item) => item.id === params.id && !item.deletedAt);
  const ids = ownedClassIds(user);
  if (!exam || !(exam.class_ids || [exam.classId]).some((classId) => ids.has(classId))) return error(res, 404, "Exam not found");
  json(res, 200, { ...examDto(store, exam), rubric: store.rubrics.find((rubric) => rubric.id === exam.rubricId) || null });
});

route("GET", "/assessments/:id", async (req, res, params, user) => {
  const handler = routes.find((item) => item.method === "GET" && item.regex.test("/exams/x"))?.handler;
  return handler(req, res, params, user);
});

route("PUT", "/exams/:id", async (req, res, params, user) => {
  const body = await readJson(req);
  const updated = mutate((store) => {
    const exam = store.exams.find((item) => item.id === params.id && !item.deletedAt);
    const ids = ownedClassIds(user);
    if (!exam || !(exam.class_ids || [exam.classId]).some((classId) => ids.has(classId))) return null;
    Object.assign(exam, body, { updatedAt: nowIso() });
    return examDto(compositeStore(), exam);
  });
  if (!updated) return error(res, 404, "Exam not found");
  json(res, 200, updated);
});

route("DELETE", "/exams/:id", async (_req, res, params) => {
  mutate((store) => {
    const exam = store.exams.find((item) => item.id === params.id);
    if (exam) exam.deletedAt = nowIso();
  });
  json(res, 204, {});
});

route("PATCH", "/exams/:id/status", async (req, res, params) => {
  const { status } = await readJson(req);
  const updated = mutate((store) => {
    const exam = store.exams.find((item) => item.id === params.id);
    if (!exam) return null;
    exam.status = status;
    exam.updatedAt = nowIso();
    return examDto(compositeStore(), exam);
  });
  if (!updated) return error(res, 404, "Exam not found");
  json(res, 200, updated);
});

route("POST", "/submissions/upload", async (req, res) => {
  const { fields, files } = await parseMultipart(req);
  const created = mutate((store) => {
    const submission = {
      id: id("submission"),
      examId: fields.examId || fields.assessment_id,
      studentId: fields.studentId || "",
      images: files.map((file) => file.storedName),
      status: "queued",
      processing: { queueState: "queued", stage: "queued", attempts: 0, updatedAt: nowIso() },
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.submissions.push(submission);
    return submission;
  });
  enqueueSubmissionProcessing(created.id, "upload");
  json(res, 201, submissionDto(compositeStore(), req, created));
});

route("GET", "/submissions", async (req, res) => {
  const examId = req.url.searchParams.get("examId") || req.url.searchParams.get("assessment_id");
  const store = compositeStore();
  json(res, 200, db().submissions.filter((item) => !examId || item.examId === examId).map((item) => submissionDto(store, req, item)));
});

route("GET", "/submissions/:id", async (req, res, params) => {
  const store = compositeStore();
  const submission = db().submissions.find((item) => item.id === params.id);
  if (!submission) return error(res, 404, "Submission not found");
  const grading = store.gradings.find((item) => item.submissionId === submission.id);
  json(res, 200, { ...submissionDto(store, req, submission), gradeId: grading?.id });
});

route("DELETE", "/submissions/:id", async (_req, res, params) => {
  const removed = mutate((store) => {
    const index = store.submissions.findIndex((submission) => submission.id === params.id);
    if (index < 0) return false;
    store.submissions.splice(index, 1);
    return true;
  });
  if (!removed) return error(res, 404, "Submission not found");
  json(res, 204, {});
});

route("GET", "/submissions/:id/ocr", async (_req, res, params) => {
  const submission = db().submissions.find((item) => item.id === params.id);
  if (!submission) return error(res, 404, "Submission not found");
  json(res, 200, { text: submission.ocrText || "", confidence: submission.confidence || 0 });
});

route("GET", "/submissions/:id/status", async (_req, res, params) => {
  const status = getSubmissionStatus(params.id);
  if (!status) return error(res, 404, "Submission not found");
  json(res, 200, status);
});

route("GET", "/submissions/:id/events", async (req, res, params) => {
  const status = getSubmissionStatus(params.id);
  if (!status) return error(res, 404, "Submission not found");

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
  res.write(`event: submission-status\ndata: ${JSON.stringify(status)}\n\n`);
  const unsubscribe = subscribeToSubmission(params.id, (snapshot) => {
    res.write(`event: submission-status\ndata: ${JSON.stringify(snapshot)}\n\n`);
  });
  const heartbeat = setInterval(() => {
    res.write(`event: heartbeat\ndata: ${JSON.stringify({ now: nowIso() })}\n\n`);
  }, 15000);
  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
    res.end();
  });
});

route("POST", "/gradings/ai-regrade", async (req, res) => {
  const { submissionId } = await readJson(req);
  const submission = mutate((store) => {
    const item = store.submissions.find((entry) => entry.id === submissionId);
    if (!item) return null;
    item.status = "queued";
    item.processing = item.processing || {};
    item.processing.stage = "queued";
    item.processing.queueState = "queued";
    item.processing.lastError = null;
    item.processing.updatedAt = nowIso();
    item.updatedAt = nowIso();
    return item;
  });
  if (!submission) return error(res, 404, "Submission not found");
  const job = enqueueSubmissionProcessing(submissionId, "ai-regrade");
  json(res, 202, { jobId: job.id, submissionId, status: "queued" });
});

listenService({
  name: "submission-service",
  port: Number(process.env.SUBMISSION_SERVICE_PORT || 8014),
  host: process.env.SUBMISSION_SERVICE_HOST || "127.0.0.1",
  routes,
});
