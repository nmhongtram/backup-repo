import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { db, loadDb, mutate } from "./db.js";
import { bearerUser, hashPassword, publicUser, signJwt, verifyPassword } from "./auth.js";
import { parseMultipart } from "./multipart.js";
import { parseRubricText, toFrontendCriteria } from "./rubricParser.js";
import { runMockPipeline } from "./gradingPipeline.js";
import { makeWorkbook } from "./xlsx.js";
import { error, id, json, nowIso, publicUrl, readJson, toNumber } from "./utils.js";

loadDb();
fs.mkdirSync(config.uploadDir, { recursive: true });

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

function classDto(store, item) {
  return {
    id: item.id,
    name: item.name,
    subject: item.subject,
    grade: item.grade,
    school_year: item.school_year,
    teacherId: item.teacherId,
    studentCount: store.enrollments.filter((e) => e.classId === item.id && !e.deletedAt).length,
    createdAt: item.createdAt,
  };
}

function studentDto(item) {
  return { id: item.id, name: item.name, email: item.email || "", student_code: item.student_code || item.studentCode || "" };
}

function examDto(store, item) {
  const rubric = store.rubrics.find((r) => r.id === item.rubricId);
  return {
    id: item.id,
    title: item.title || item.name,
    name: item.name || item.title,
    classId: item.classId || item.class_ids?.[0],
    class_ids: item.class_ids || [item.classId].filter(Boolean),
    rubricId: item.rubricId || "",
    maxScore: item.maxScore ?? item.total_score,
    total_score: item.total_score ?? item.maxScore,
    duration: item.duration || 45,
    status: item.status,
    rubric_exists: Boolean(rubric),
    submissionCount: store.submissions.filter((s) => s.examId === item.id || s.assessment_id === item.id).length,
    createdAt: item.createdAt,
  };
}

function submissionDto(store, req, item) {
  const student = store.students.find((s) => s.id === item.studentId);
  const images = (item.images || []).map((storedName) => publicUrl(req, `/uploads/${storedName}`));
  return {
    id: item.id,
    examId: item.examId,
    assessment_id: item.examId,
    studentId: item.studentId,
    studentName: student?.name || "Chưa gán",
    images,
    status: item.status,
    ocrText: item.ocrText,
    confidence: item.confidence,
    createdAt: item.createdAt,
  };
}

function gradingDto(store, grading) {
  const submission = store.submissions.find((s) => s.id === grading.submissionId);
  const exam = store.exams.find((e) => e.id === submission?.examId);
  const rubric = store.rubrics.find((r) => r.id === exam?.rubricId);
  return {
    id: grading.id,
    submissionId: grading.submissionId,
    totalScore: grading.finalTotalScore ?? grading.totalScore,
    ai_total_score: grading.totalScore,
    final_total_score: grading.finalTotalScore ?? grading.totalScore,
    maxScore: grading.maxScore,
    scores: grading.scores,
    step_scores: grading.scores.map((score) => {
      const criterion = rubric?.criteria?.find((c) => c.id === score.criteriaId);
      return {
        id: `${grading.id}:${score.criteriaId}`,
        criteriaId: score.criteriaId,
        step_label: criterion?.content || score.criteriaId,
        ai_score: score.score,
        final_score: score.finalScore ?? score.score,
        max_score: score.maxScore,
        ai_confidence: score.confidence,
        error_description: score.feedback || "",
      };
    }),
    annotations: grading.annotations || [],
    overallFeedback: grading.finalFeedback ?? grading.overallFeedback,
    ai_feedback_draft: grading.overallFeedback,
    confidence: grading.confidence,
    status: grading.status,
    createdAt: grading.createdAt,
    updatedAt: grading.updatedAt,
  };
}

function requireOwnership(user, resource, field = "teacherId") {
  return resource && resource[field] === user.id && !resource.deletedAt;
}

route("GET", "/health", async (_req, res) => json(res, 200, { status: "ok", env: config.env, runtime: "node" }), { auth: false });
route("GET", "/api/health", async (_req, res) => json(res, 200, { status: "ok", env: config.env, runtime: "node" }), { auth: false });

route("POST", "/auth/register", async (req, res) => {
  const body = await readJson(req);
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email.includes("@") || password.length < 6 || !body.name) return error(res, 400, "Email, name and password >= 6 chars are required");
  const created = mutate((store) => {
    if (store.users.some((user) => user.email === email && !user.deletedAt)) return null;
    const user = {
      id: id("user"),
      email,
      name: String(body.name).trim(),
      role: body.role === "student" ? "student" : "teacher",
      passwordHash: hashPassword(password),
      emailVerified: config.env === "development",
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
route("POST", "/auth/logout", async (_req, res) => json(res, 200, { ok: true }));
route("POST", "/auth/refresh", async (_req, res, _params, user) => json(res, 200, { accessToken: signJwt({ sub: user.id, role: user.role }) }));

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
      subject: body.subject || "Toán",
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
  const studentIds = new Set(store.enrollments.filter((e) => e.classId === params.id && !e.deletedAt).map((e) => e.studentId));
  json(res, 200, store.students.filter((s) => studentIds.has(s.id) && !s.deletedAt).map(studentDto));
});

route("POST", "/students", async (req, res, _params, user) => {
  const body = await readJson(req);
  const created = mutate((store) => {
    const klass = store.classes.find((item) => item.id === (body.classId || body.class_id));
    if (!requireOwnership(user, klass)) return null;
    const student = { id: id("student"), name: body.name, email: body.email || "", student_code: body.student_code || body.studentCode || "", createdAt: nowIso() };
    store.students.push(student);
    store.enrollments.push({ id: id("enroll"), classId: klass.id, studentId: student.id, createdAt: nowIso() });
    return studentDto(student);
  });
  if (!created) return error(res, 404, "Class not found");
  json(res, 201, created);
});

route("POST", "/classes/:id/students", async (req, res, params, user) => {
  const body = await readJson(req);
  const result = mutate((store) => {
    const klass = store.classes.find((item) => item.id === params.id);
    if (!requireOwnership(user, klass)) return null;
    const student = body.studentId
      ? store.students.find((item) => item.id === body.studentId)
      : { id: id("student"), name: body.name, email: body.email || "", student_code: body.student_code || "", createdAt: nowIso() };
    if (!body.studentId) store.students.push(student);
    if (!store.enrollments.some((e) => e.classId === params.id && e.studentId === student.id && !e.deletedAt)) {
      store.enrollments.push({ id: id("enroll"), classId: params.id, studentId: student.id, createdAt: nowIso() });
    }
    return studentDto(student);
  });
  if (!result) return error(res, 404, "Class not found");
  json(res, 201, result);
});

route("POST", "/students/import", async (req, res, _params, user) => {
  const contentType = req.headers["content-type"] || "";
  const rows = [];
  let classId;
  if (contentType.includes("multipart/form-data")) {
    const { fields, files } = await parseMultipart(req);
    classId = fields.classId || fields.class_id;
    const file = files[0];
    const text = file ? fs.readFileSync(file.path, "utf8") : "";
    rows.push(...text.split(/\r?\n/).filter(Boolean));
  } else {
    const body = await readJson(req);
    classId = body.classId || body.class_id;
    rows.push(...String(body.csv || "").split(/\r?\n/).filter(Boolean));
  }
  const result = mutate((store) => {
    const klass = store.classes.find((item) => item.id === classId);
    if (!requireOwnership(user, klass)) return null;
    const errors = [];
    let success = 0;
    rows.forEach((row, index) => {
      const [name, studentCode, email] = row.split(",").map((value) => value?.trim());
      if (!name || name.toLowerCase() === "name") return;
      if (name.length < 2) {
        errors.push({ row: index + 1, reason: "Missing student name" });
        return;
      }
      const student = { id: id("student"), name, email: email || "", student_code: studentCode || "", createdAt: nowIso() };
      store.students.push(student);
      store.enrollments.push({ id: id("enroll"), classId, studentId: student.id, createdAt: nowIso() });
      success += 1;
    });
    return { success, errors };
  });
  if (!result) return error(res, 404, "Class not found");
  json(res, 200, result);
});

route("DELETE", "/students/:id", async (_req, res, params) => {
  mutate((store) => {
    const student = store.students.find((item) => item.id === params.id);
    if (student) student.deletedAt = nowIso();
  });
  json(res, 204, {});
});

route("GET", "/exams", async (req, res, _params, user) => {
  const store = db();
  const classId = req.url.searchParams.get("classId") || req.url.searchParams.get("class_id");
  const ownedClassIds = new Set(store.classes.filter((klass) => requireOwnership(user, klass)).map((klass) => klass.id));
  const items = store.exams.filter((exam) => !exam.deletedAt && (exam.class_ids || [exam.classId]).some((id) => ownedClassIds.has(id)));
  json(res, 200, items.filter((exam) => !classId || (exam.class_ids || [exam.classId]).includes(classId)).map((exam) => examDto(store, exam)));
});
route("GET", "/assessments", async (req, res, params, user) => routes.find((r) => r.method === "GET" && r.regex.test("/exams")).handler(req, res, params, user));

route("POST", "/exams", async (req, res, _params, user) => {
  const body = await readJson(req);
  const classIds = body.class_ids || body.classIds || [body.classId].filter(Boolean);
  const created = mutate((store) => {
    if (!classIds.every((classId) => requireOwnership(user, store.classes.find((klass) => klass.id === classId)))) return null;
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
    return examDto(store, item);
  });
  if (!created) return error(res, 403, "Class is not accessible");
  json(res, 201, created);
});
route("POST", "/assessments", async (req, res, params, user) => routes.find((r) => r.method === "POST" && r.regex.test("/exams")).handler(req, res, params, user));

route("GET", "/exams/:id", async (_req, res, params, user) => {
  const store = db();
  const exam = store.exams.find((item) => item.id === params.id && !item.deletedAt);
  const klass = store.classes.find((item) => item.id === exam?.classId);
  if (!exam || !requireOwnership(user, klass)) return error(res, 404, "Exam not found");
  json(res, 200, { ...examDto(store, exam), rubric: store.rubrics.find((r) => r.id === exam.rubricId) || null });
});
route("GET", "/assessments/:id", async (req, res, params, user) => routes.find((r) => r.method === "GET" && r.regex.test("/exams/x")).handler(req, res, params, user));

route("PUT", "/exams/:id", async (req, res, params, user) => {
  const body = await readJson(req);
  const updated = mutate((store) => {
    const exam = store.exams.find((item) => item.id === params.id && !item.deletedAt);
    const klass = store.classes.find((item) => item.id === exam?.classId);
    if (!exam || !requireOwnership(user, klass)) return null;
    Object.assign(exam, body, { updatedAt: nowIso() });
    return examDto(store, exam);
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
    return examDto(store, exam);
  });
  if (!updated) return error(res, 404, "Exam not found");
  json(res, 200, updated);
});
route("PATCH", "/assessments/:id/publish", async (_req, res, params) => {
  const updated = mutate((store) => {
    const exam = store.exams.find((item) => item.id === params.id);
    if (!exam) return null;
    exam.status = "published";
    return examDto(store, exam);
  });
  if (!updated) return error(res, 404, "Assessment not found");
  json(res, 200, updated);
});

route("POST", "/assessments/:id/duplicate", async (_req, res, params) => {
  const created = mutate((store) => {
    const exam = store.exams.find((item) => item.id === params.id);
    if (!exam) return null;
    const copy = { ...exam, id: id("exam"), title: `Copy of ${exam.title}`, name: `Copy of ${exam.name}`, status: "draft", date: new Date().toISOString().slice(0, 10), createdAt: nowIso() };
    const rubric = store.rubrics.find((item) => item.id === exam.rubricId);
    if (rubric) {
      const rubricCopy = { ...structuredClone(rubric), id: id("rubric"), title: `Copy of ${rubric.title}`, createdAt: nowIso() };
      store.rubrics.push(rubricCopy);
      copy.rubricId = rubricCopy.id;
    }
    store.exams.push(copy);
    return examDto(store, copy);
  });
  if (!created) return error(res, 404, "Assessment not found");
  json(res, 201, created);
});

route("GET", "/rubrics", async (_req, res) => json(res, 200, db().rubrics));
route("POST", "/rubrics", async (req, res) => {
  const body = await readJson(req);
  const rubric = mutate((store) => {
    const item = {
      id: id("rubric"),
      title: body.title,
      subject: body.subject || "Toán",
      grade: toNumber(body.grade, 10),
      criteria: body.criteria || [],
      totalScore: (body.criteria || []).reduce((sum, c) => sum + toNumber(c.maxScore), 0),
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

route("POST", "/rubrics/parse-text", async (req, res) => {
  const { assessment_id, assessmentId, raw_text, rawText } = await readJson(req);
  const parsed = parseRubricText(raw_text || rawText);
  const saved = mutate((store) => {
    const exam = store.exams.find((item) => item.id === (assessment_id || assessmentId));
    if (!exam) return null;
    const criteria = toFrontendCriteria(parsed);
    const rubric = {
      id: id("rubric"),
      title: `Rubric ${exam.title || exam.name}`,
      subject: "Toán",
      grade: 10,
      structure: parsed,
      criteria,
      totalScore: criteria.reduce((sum, c) => sum + c.maxScore, 0),
      createdAt: nowIso(),
    };
    store.rubrics.push(rubric);
    exam.rubricId = rubric.id;
    return { exam, rubric };
  });
  if (!saved) return error(res, 404, "Assessment not found");
  const totalParsed = saved.rubric.totalScore;
  const totalAssessment = saved.exam.maxScore ?? saved.exam.total_score;
  json(res, 200, {
    rubric_id: saved.rubric.id,
    parsed_structure: parsed,
    total_parsed: totalParsed,
    total_assessment: totalAssessment,
    warning: Math.abs(totalParsed - totalAssessment) > 0.001 ? "Tổng điểm rubric lệch tổng điểm bài kiểm tra" : undefined,
  });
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
    rubric.totalScore = (rubric.criteria || []).reduce((sum, c) => sum + toNumber(c.maxScore), 0);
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

route("POST", "/submissions/upload", async (req, res) => {
  const { fields, files } = await parseMultipart(req);
  const created = mutate((store) => {
    const submission = {
      id: id("submission"),
      examId: fields.examId || fields.assessment_id,
      studentId: fields.studentId || "",
      images: files.map((file) => file.storedName),
      status: "pending",
      createdAt: nowIso(),
    };
    store.submissions.push(submission);
    runMockPipeline(store, submission);
    return submission;
  });
  json(res, 201, submissionDto(db(), req, created));
});

route("POST", "/submissions/batch", async (req, res) => {
  const { fields, files } = await parseMultipart(req);
  const accepted = [".jpg", ".jpeg", ".png", ".heic", ".pdf", ".docx", ".doc"];
  const result = mutate((store) => {
    const created = [];
    const errors = [];
    files.slice(0, 50).forEach((file, index) => {
      const ext = path.extname(file.originalName).toLowerCase();
      if (!accepted.includes(ext) || file.size > 20 * 1024 * 1024) {
        errors.push({ file: file.originalName, index, reason: "Unsupported format or file too large" });
        return;
      }
      const submission = {
        id: id("submission"),
        examId: fields.examId || fields.assessment_id || fields.assessmentId,
        studentId: fields.studentId || "",
        images: [file.storedName],
        status: "queued",
        createdAt: nowIso(),
      };
      store.submissions.push(submission);
      runMockPipeline(store, submission);
      created.push(submission);
    });
    return { created, errors };
  });
  json(res, 201, { submissions: result.created.map((item) => submissionDto(db(), req, item)), errors: result.errors });
});

route("GET", "/submissions", async (req, res) => {
  const examId = req.url.searchParams.get("examId") || req.url.searchParams.get("assessment_id");
  const store = db();
  json(res, 200, store.submissions.filter((item) => !examId || item.examId === examId).map((item) => submissionDto(store, req, item)));
});

route("GET", "/submissions/:id", async (req, res, params) => {
  const store = db();
  const submission = store.submissions.find((item) => item.id === params.id);
  if (!submission) return error(res, 404, "Submission not found");
  const grading = store.gradings.find((item) => item.submissionId === submission.id);
  json(res, 200, { ...submissionDto(store, req, submission), gradeId: grading?.id });
});

route("PATCH", "/submissions/:id/status", async (req, res, params) => {
  const { status } = await readJson(req);
  const updated = mutate((store) => {
    const item = store.submissions.find((submission) => submission.id === params.id);
    if (!item) return null;
    item.status = status;
    return item;
  });
  if (!updated) return error(res, 404, "Submission not found");
  json(res, 200, submissionDto(db(), req, updated));
});

route("POST", "/submissions/:id/assign", async (req, res, params) => {
  const { student_id, studentId } = await readJson(req);
  const updated = mutate((store) => {
    const item = store.submissions.find((submission) => submission.id === params.id);
    if (!item) return null;
    item.studentId = student_id || studentId;
    return item;
  });
  if (!updated) return error(res, 404, "Submission not found");
  json(res, 200, submissionDto(db(), req, updated));
});

route("GET", "/submissions/:id/ocr", async (_req, res, params) => {
  const submission = db().submissions.find((item) => item.id === params.id);
  if (!submission) return error(res, 404, "Submission not found");
  json(res, 200, { text: submission.ocrText || "", confidence: submission.confidence || 0 });
});

route("GET", "/gradings", async (req, res) => {
  const submissionId = req.url.searchParams.get("submissionId");
  const items = db().gradings.filter((item) => !submissionId || item.submissionId === submissionId);
  if (submissionId && !items[0]) return error(res, 404, "Grading not found");
  json(res, 200, submissionId ? gradingDto(db(), items[0]) : items.map((item) => gradingDto(db(), item)));
});

route("POST", "/gradings", async (req, res) => {
  const body = await readJson(req);
  const created = mutate((store) => {
    const submission = store.submissions.find((item) => item.id === body.submissionId);
    if (!submission) return null;
    const exam = store.exams.find((item) => item.id === submission.examId);
    const scores = body.scores || [];
    const grading = {
      id: id("grading"),
      submissionId: submission.id,
      totalScore: scores.reduce((sum, item) => sum + toNumber(item.score), 0),
      maxScore: exam?.maxScore || scores.reduce((sum, item) => sum + toNumber(item.maxScore), 0),
      scores,
      annotations: [],
      overallFeedback: body.overallFeedback || "",
      confidence: "medium",
      status: "teacher_reviewed",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.gradings.push(grading);
    submission.status = "graded";
    return grading;
  });
  if (!created) return error(res, 404, "Submission not found");
  json(res, 201, gradingDto(db(), created));
});

route("POST", "/gradings/ai-regrade", async (req, res) => {
  const { submissionId } = await readJson(req);
  const grading = mutate((store) => {
    const submission = store.submissions.find((item) => item.id === submissionId);
    if (!submission) return null;
    return runMockPipeline(store, submission);
  });
  if (!grading) return error(res, 404, "Submission not found");
  json(res, 200, gradingDto(db(), grading));
});

route("GET", "/gradings/:id", async (_req, res, params) => {
  const grading = db().gradings.find((item) => item.id === params.id);
  if (!grading) return error(res, 404, "Grading not found");
  json(res, 200, gradingDto(db(), grading));
});

route("PUT", "/gradings/:id", async (req, res, params, user) => {
  const body = await readJson(req);
  const updated = mutate((store) => {
    const grading = store.gradings.find((item) => item.id === params.id);
    if (!grading) return null;
    Object.assign(grading, {
      scores: body.scores || grading.scores,
      overallFeedback: body.overallFeedback ?? grading.overallFeedback,
      status: body.status || grading.status,
      teacherId: user.id,
      updatedAt: nowIso(),
    });
    grading.totalScore = grading.scores.reduce((sum, item) => sum + toNumber(item.score), 0);
    return grading;
  });
  if (!updated) return error(res, 404, "Grading not found");
  json(res, 200, gradingDto(db(), updated));
});

route("POST", "/gradings/:id/finalize", async (_req, res, params, user) => {
  const updated = mutate((store) => {
    const grading = store.gradings.find((item) => item.id === params.id);
    if (!grading) return null;
    grading.status = "final";
    grading.teacherId = user.id;
    grading.finalTotalScore = grading.totalScore;
    grading.updatedAt = nowIso();
    return grading;
  });
  if (!updated) return error(res, 404, "Grading not found");
  json(res, 200, gradingDto(db(), updated));
});

route("GET", "/grading-results", async (req, res) => {
  const assessmentId = req.url.searchParams.get("assessment_id") || req.url.searchParams.get("assessmentId");
  const store = db();
  const results = store.gradings.filter((grading) => {
    const submission = store.submissions.find((item) => item.id === grading.submissionId);
    return !assessmentId || submission?.examId === assessmentId;
  });
  json(res, 200, results.map((item) => gradingDto(store, item)));
});

route("GET", "/grading-results/:id", async (req, res, params) => routes.find((r) => r.method === "GET" && r.regex.test("/gradings/x")).handler(req, res, params));

route("POST", "/grading-results/:id/approve", async (_req, res, params, user) => {
  const updated = mutate((store) => {
    const grading = store.gradings.find((item) => item.id === params.id);
    if (!grading) return null;
    grading.scores.forEach((score) => {
      score.finalScore = score.finalScore ?? score.score;
    });
    grading.finalTotalScore = grading.scores.reduce((sum, score) => sum + toNumber(score.finalScore), 0);
    grading.status = "teacher_approved";
    grading.teacherId = user.id;
    grading.updatedAt = nowIso();
    store.gradeChangeLogs.push({ id: id("log"), gradingId: grading.id, type: "approve", changed_by: user.id, timestamp: nowIso() });
    return grading;
  });
  if (!updated) return error(res, 404, "Grading result not found");
  json(res, 200, gradingDto(db(), updated));
});

route("POST", "/grading-results/:id/reject", async (_req, res, params) => {
  const updated = mutate((store) => {
    const grading = store.gradings.find((item) => item.id === params.id);
    if (!grading) return null;
    grading.status = "needs_review";
    grading.updatedAt = nowIso();
    return grading;
  });
  if (!updated) return error(res, 404, "Grading result not found");
  json(res, 200, gradingDto(db(), updated));
});

route("PATCH", "/grading-results/:id/feedback", async (req, res, params) => {
  const { final_feedback, finalFeedback } = await readJson(req);
  const updated = mutate((store) => {
    const grading = store.gradings.find((item) => item.id === params.id);
    if (!grading) return null;
    grading.finalFeedback = final_feedback ?? finalFeedback;
    grading.updatedAt = nowIso();
    return grading;
  });
  if (!updated) return error(res, 404, "Grading result not found");
  json(res, 200, gradingDto(db(), updated));
});

route("PATCH", "/step-scores/:id", async (req, res, params, user) => {
  const body = await readJson(req);
  const [gradingId, criteriaId] = params.id.split(":");
  const updated = mutate((store) => {
    const grading = store.gradings.find((item) => item.id === gradingId);
    const score = grading?.scores.find((item) => item.criteriaId === criteriaId);
    if (!grading || !score) return null;
    store.gradeChangeLogs.push({
      id: id("log"),
      gradingId,
      criteriaId,
      previous: score.finalScore ?? score.score,
      next: toNumber(body.final_score ?? body.finalScore),
      changed_by: user.id,
      timestamp: nowIso(),
    });
    score.finalScore = Math.max(0, Math.min(score.maxScore, toNumber(body.final_score ?? body.finalScore)));
    score.finalNote = body.final_note ?? body.finalNote;
    grading.finalTotalScore = grading.scores.reduce((sum, item) => sum + toNumber(item.finalScore ?? item.score), 0);
    grading.updatedAt = nowIso();
    return grading;
  });
  if (!updated) return error(res, 404, "Step score not found");
  json(res, 200, gradingDto(db(), updated));
});

route("POST", "/grading-results/:id/undo-last", async (_req, res, params) => {
  const updated = mutate((store) => {
    const logIndex = store.gradeChangeLogs.map((log) => log.gradingId).lastIndexOf(params.id);
    if (logIndex < 0) return null;
    const log = store.gradeChangeLogs.splice(logIndex, 1)[0];
    const grading = store.gradings.find((item) => item.id === params.id);
    const score = grading?.scores.find((item) => item.criteriaId === log.criteriaId);
    if (score && log.previous !== undefined) score.finalScore = log.previous;
    if (grading) grading.finalTotalScore = grading.scores.reduce((sum, item) => sum + toNumber(item.finalScore ?? item.score), 0);
    return grading;
  });
  if (!updated) return error(res, 404, "Nothing to undo");
  json(res, 200, gradingDto(db(), updated));
});

function gradebookRows(store, examId) {
  return store.submissions
    .filter((submission) => submission.examId === examId)
    .map((submission) => {
      const student = store.students.find((item) => item.id === submission.studentId);
      const grading = store.gradings.find((item) => item.submissionId === submission.id);
      const exam = store.exams.find((item) => item.id === examId);
      const score = grading?.finalTotalScore ?? grading?.totalScore ?? 0;
      return {
        id: submission.id,
        studentId: student?.id || "",
        studentName: student?.name || "Chưa gán",
        student_code: student?.student_code || "",
        examId,
        examTitle: exam?.title || exam?.name || "",
        score,
        ai_total_score: grading?.totalScore ?? 0,
        final_total_score: grading?.finalTotalScore ?? grading?.totalScore ?? 0,
        maxScore: exam?.maxScore || 10,
        percentage: Math.round((score / (exam?.maxScore || 10)) * 100),
        letterGrade: score >= 8 ? "A" : score >= 6.5 ? "B" : score >= 5 ? "C" : "D",
        status: grading?.status || submission.status,
        graded_at: grading?.updatedAt || grading?.createdAt || "",
        grading: grading ? gradingDto(store, grading) : undefined,
        createdAt: submission.createdAt,
      };
    });
}

route("GET", "/gradebook", async (req, res) => {
  const examId = req.url.searchParams.get("assessment_id") || req.url.searchParams.get("examId");
  json(res, 200, gradebookRows(db(), examId));
});

route("GET", "/gradebook/exam/:id", async (_req, res, params) => json(res, 200, gradebookRows(db(), params.id)));
route("GET", "/gradebook/exam/:id/summary", async (_req, res, params) => {
  const store = db();
  const exam = store.exams.find((item) => item.id === params.id);
  const rows = gradebookRows(store, params.id);
  const scores = rows.map((row) => row.score);
  json(res, 200, {
    examId: params.id,
    examTitle: exam?.title || exam?.name || "",
    totalStudents: rows.length,
    avgScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
    highestScore: scores.length ? Math.max(...scores) : 0,
    lowestScore: scores.length ? Math.min(...scores) : 0,
    passRate: scores.length ? Math.round((scores.filter((s) => s >= 5).length / scores.length) * 100) : 0,
    gradeDistribution: rows.reduce((acc, row) => ({ ...acc, [row.letterGrade]: (acc[row.letterGrade] || 0) + 1 }), {}),
  });
});

route("GET", "/gradebook/export", async (req, res) => exportGradebook(req, res, req.url.searchParams.get("assessment_id") || req.url.searchParams.get("examId")));
route("GET", "/gradebook/exam/:id/export", async (req, res, params) => exportGradebook(req, res, params.id));

function exportGradebook(_req, res, examId) {
  const rows = gradebookRows(db(), examId);
  const table = [["STT", "Ten HS", "Ma HS", "Diem AI", "Diem GV", "Trang thai", "Ngay cham"]].concat(
    rows.map((row, index) => [index + 1, row.studentName, row.student_code, row.ai_total_score, row.final_total_score, row.status, row.graded_at]),
  );
  const buffer = makeWorkbook(table);
  res.writeHead(200, {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": 'attachment; filename="gradebook.xlsx"',
    "Content-Length": buffer.length,
  });
  res.end(buffer);
}

const server = http.createServer(async (rawReq, res) => {
  const origin = rawReq.headers.origin;
  if (!origin || config.corsOrigins.includes(origin) || config.env === "development") {
    res.setHeader("Access-Control-Allow-Origin", origin || "*");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type");
  if (rawReq.method === "OPTIONS") return res.end();

  const url = new URL(rawReq.url, `http://${rawReq.headers.host || "localhost"}`);
  const pathname = url.pathname.replace(/^\/api\/v1/, "").replace(/^\/api(?!\/health)/, "") || "/";
  const req = Object.assign(rawReq, { url, pathname });

  if (pathname.startsWith("/uploads/")) {
    const name = path.basename(pathname);
    const file = path.join(config.uploadDir, name);
    if (!fs.existsSync(file)) return error(res, 404, "File not found");
    res.writeHead(200, { "Content-Type": "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  }

  const matched = routes.find((item) => item.method === rawReq.method && item.regex.test(pathname));
  if (!matched) return error(res, 404, `Route not found: ${rawReq.method} ${pathname}`);
  const match = pathname.match(matched.regex);
  const params = Object.fromEntries(matched.names.map((name, index) => [name, decodeURIComponent(match[index + 1])]));
  const store = db();
  const user = matched.auth ? bearerUser(rawReq, store) : null;
  if (matched.auth && !user) return error(res, 401, "Unauthorized");

  try {
    await matched.handler(req, res, params, user);
  } catch (err) {
    console.error(err);
    error(res, err.status || 500, err.message || "Internal server error");
  }
});

server.listen(config.port, config.host, () => {
  console.log(`${config.appName} listening on http://${config.host}:${config.port}`);
});
