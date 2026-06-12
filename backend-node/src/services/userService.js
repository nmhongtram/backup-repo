import { db, loadDb, mutate } from "../lib/db.js";
import { classDto, requireOwnership, studentDto } from "../domain/domainDtos.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { error, id, json, nowIso, readJson, toNumber } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

route("GET", "/users/me", async (_req, res, _params, user) => {
  json(res, 200, { id: user.id, email: user.email, name: user.name, role: user.role });
});

route("GET", "/classes", async (_req, res, _params, user) => {
  const store = db();
  json(res, 200, store.classes.filter((item) => requireOwnership(user, item)).map((item) => classDto(store, item)));
});

route("POST", "/classes", async (req, res, _params, user) => {
  const body = await readJson(req);
  const created = mutate((store) => {
    const item = {
      id: id("class"),
      name: body.name,
      subject: body.subject || "Toan",
      grade: toNumber(body.grade, 10),
      school_year: body.school_year || body.schoolYear || "2025-2026",
      teacherId: user.id,
      createdAt: nowIso(),
    };
    store.classes.push(item);
    return classDto(store, item);
  });
  json(res, 201, created);
});

route("GET", "/classes/:id", async (_req, res, params, user) => {
  const store = db();
  const item = store.classes.find((klass) => klass.id === params.id);
  if (!requireOwnership(user, item)) return error(res, 404, "Class not found");
  json(res, 200, classDto(store, item));
});

route("PUT", "/classes/:id", async (req, res, params, user) => {
  const body = await readJson(req);
  const updated = mutate((store) => {
    const item = store.classes.find((klass) => klass.id === params.id);
    if (!requireOwnership(user, item)) return null;
    Object.assign(item, {
      name: body.name ?? item.name,
      subject: body.subject ?? item.subject,
      grade: body.grade !== undefined ? toNumber(body.grade, item.grade) : item.grade,
      school_year: body.school_year ?? body.schoolYear ?? item.school_year,
      updatedAt: nowIso(),
    });
    return classDto(store, item);
  });
  if (!updated) return error(res, 404, "Class not found");
  json(res, 200, updated);
});

route("DELETE", "/classes/:id", async (_req, res, params, user) => {
  const ok = mutate((store) => {
    const item = store.classes.find((klass) => klass.id === params.id);
    if (!requireOwnership(user, item)) return false;
    item.deletedAt = nowIso();
    return true;
  });
  if (!ok) return error(res, 404, "Class not found");
  json(res, 204, {});
});

route("GET", "/classes/:id/students", async (_req, res, params, user) => {
  const store = db();
  const klass = store.classes.find((item) => item.id === params.id);
  if (!requireOwnership(user, klass)) return error(res, 404, "Class not found");
  const studentIds = new Set(store.enrollments.filter((entry) => entry.classId === params.id && !entry.deletedAt).map((entry) => entry.studentId));
  json(res, 200, store.students.filter((student) => studentIds.has(student.id) && !student.deletedAt).map(studentDto));
});

route("POST", "/classes/:id/students", async (req, res, params, user) => {
  const body = await readJson(req);
  const result = mutate((store) => {
    const klass = store.classes.find((item) => item.id === params.id);
    if (!requireOwnership(user, klass)) return null;
    let student = body.studentId
      ? store.students.find((item) => item.id === body.studentId)
      : store.students.find((item) => item.email && body.email && item.email.toLowerCase() === String(body.email).toLowerCase() && !item.deletedAt);
    if (!student) {
      student = { id: id("student"), name: body.name, email: body.email || "", student_code: body.student_code || "", createdAt: nowIso() };
      store.students.push(student);
    } else {
      student.name = body.name || student.name;
      student.student_code = body.student_code || body.studentCode || student.student_code || "";
      student.updatedAt = nowIso();
    }
    if (!store.enrollments.some((entry) => entry.classId === params.id && entry.studentId === student.id && !entry.deletedAt)) {
      store.enrollments.push({ id: id("enroll"), classId: params.id, studentId: student.id, createdAt: nowIso() });
    }
    return studentDto(student);
  });
  if (!result) return error(res, 404, "Class not found");
  json(res, 201, result);
});

route("DELETE", "/classes/:id/students/:studentId", async (_req, res, params, user) => {
  const removed = mutate((store) => {
    const klass = store.classes.find((item) => item.id === params.id);
    if (!requireOwnership(user, klass)) return false;
    const enrollment = store.enrollments.find((item) => item.classId === params.id && item.studentId === params.studentId && !item.deletedAt);
    if (!enrollment) return false;
    enrollment.deletedAt = nowIso();
    return true;
  });
  if (!removed) return error(res, 404, "Student enrollment not found");
  json(res, 204, {});
});

route("GET", "/students/:id", async (_req, res, params) => {
  const student = db().students.find((item) => item.id === params.id && !item.deletedAt);
  if (!student) return error(res, 404, "Student not found");
  json(res, 200, studentDto(student));
});

route("DELETE", "/students/:id", async (_req, res, params) => {
  mutate((store) => {
    const student = store.students.find((item) => item.id === params.id);
    if (student) student.deletedAt = nowIso();
  });
  json(res, 204, {});
});

listenService({
  name: "user-service",
  port: Number(process.env.USER_SERVICE_PORT || 8012),
  host: process.env.USER_SERVICE_HOST || "127.0.0.1",
  routes,
});
