import { db, loadDb, mutate, mutateServiceDb, serviceDb } from "../lib/db.js";
import { findStudentProfileForUser, gradebookRows, gradingDto, regradeDto, studentGradebook, toScoreTotal } from "../domain/domainDtos.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { publishSubmissionStatus } from "../domain/submissionProcessor.js";
import { makeWorkbook } from "../lib/xlsx.js";
import { error, id, json, nowIso, readJson, toNumber } from "../lib/utils.js";

loadDb();

const { routes, route } = createRouter();

function compositeStore() {
  const gradingStore = db();
  const submissionStore = serviceDb("submission");
  const userStore = serviceDb("user");
  const rubricStore = serviceDb("rubric");
  return {
    ...gradingStore,
    submissions: submissionStore.submissions,
    exams: submissionStore.exams,
    classes: userStore.classes,
    students: userStore.students,
    enrollments: userStore.enrollments,
    rubrics: rubricStore.rubrics,
  };
}

function updateSubmission(submissionId, updater) {
  mutateServiceDb("submission", (store) => {
    const submission = store.submissions.find((item) => item.id === submissionId);
    if (!submission) return;
    updater(submission);
    submission.updatedAt = nowIso();
  });
  publishSubmissionStatus(submissionId);
}

route("GET", "/gradings", async (req, res) => {
  const submissionId = req.url.searchParams.get("submissionId");
  const items = db().gradings.filter((item) => !submissionId || item.submissionId === submissionId);
  if (submissionId && !items[0]) return error(res, 404, "Grading not found");
  const store = compositeStore();
  json(res, 200, submissionId ? gradingDto(store, items[0]) : items.map((item) => gradingDto(store, item)));
});

route("GET", "/gradings/:id", async (_req, res, params) => {
  const grading = db().gradings.find((item) => item.id === params.id);
  if (!grading) return error(res, 404, "Grading not found");
  json(res, 200, gradingDto(compositeStore(), grading));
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
    grading.totalScore = toScoreTotal(grading.scores);
    return grading;
  });
  if (!updated) return error(res, 404, "Grading not found");
  updateSubmission(updated.submissionId, (submission) => {
    submission.status = body.status === "final" ? "graded" : "needs_review";
    submission.reviewDecision = body.status === "final" ? "teacher_finalized" : "teacher_reviewed";
  });
  json(res, 200, gradingDto(compositeStore(), updated));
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
  updateSubmission(updated.submissionId, (submission) => {
    submission.status = "graded";
    submission.reviewDecision = "teacher_finalized";
  });
  json(res, 200, gradingDto(compositeStore(), updated));
});

route("POST", "/gradings/ai-regrade", async (req, res) => {
  const { submissionId } = await readJson(req);
  const submission = mutateServiceDb("submission", (store) => {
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
  json(res, 202, { submissionId, status: "queued", message: "Regrade is queued by submission-service worker" });
});

route("GET", "/gradebook/exam/:id", async (_req, res, params) => json(res, 200, gradebookRows(compositeStore(), params.id)));

route("GET", "/gradebook/exam/:id/summary", async (_req, res, params) => {
  const store = compositeStore();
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
    passRate: scores.length ? Math.round((scores.filter((score) => score >= 5).length / scores.length) * 100) : 0,
    gradeDistribution: rows.reduce((acc, row) => ({ ...acc, [row.letterGrade]: (acc[row.letterGrade] || 0) + 1 }), {}),
  });
});

route("GET", "/gradebook/student/me", async (_req, res, _params, user) => {
  const store = compositeStore();
  const student = findStudentProfileForUser(store, user);
  if (!student) return error(res, 404, "Student profile not found");
  json(res, 200, studentGradebook(store, student.id));
});

route("GET", "/gradebook/student/:id", async (_req, res, params) => {
  json(res, 200, studentGradebook(compositeStore(), params.id));
});

route("GET", "/gradebook/exam/:id/export", async (_req, res, params) => {
  const rows = gradebookRows(compositeStore(), params.id);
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
});

route("GET", "/regrades", async (req, res, _params, user) => {
  const status = req.url.searchParams.get("status");
  const store = compositeStore();
  const student = findStudentProfileForUser(store, user);
  const items = db().regrades.filter((item) => {
    if (status && item.status !== status) return false;
    if (user.role === "student") return student ? item.studentId === student.id : false;
    return true;
  });
  json(res, 200, items.map((item) => regradeDto(store, item)));
});

route("GET", "/regrades/:id", async (_req, res, params, user) => {
  const store = compositeStore();
  const student = findStudentProfileForUser(store, user);
  const item = db().regrades.find((regrade) => regrade.id === params.id);
  if (!item) return error(res, 404, "Regrade request not found");
  if (user.role === "student" && (!student || item.studentId !== student.id)) return error(res, 403, "Forbidden");
  json(res, 200, regradeDto(store, item));
});

route("POST", "/regrades", async (req, res, _params, user) => {
  const body = await readJson(req);
  const store = compositeStore();
  const created = mutate((gradingStore) => {
    const submission = store.submissions.find((item) => item.id === body.submissionId);
    if (!submission) return null;
    const student = findStudentProfileForUser(store, user) || store.students.find((item) => item.id === submission.studentId);
    if (!student) return null;
    const grading = gradingStore.gradings.find((item) => item.submissionId === submission.id);
    const item = {
      id: id("regrade"),
      submissionId: submission.id,
      studentId: student.id,
      examId: submission.examId,
      originalScore: grading?.finalTotalScore ?? grading?.totalScore ?? 0,
      requestedScore: toNumber(body.requestedScore, grading?.finalTotalScore ?? grading?.totalScore ?? 0),
      reason: body.reason || "other",
      description: body.description || "",
      status: "pending",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    gradingStore.regrades.push(item);
    return item;
  });
  if (!created) return error(res, 404, "Submission not found");
  json(res, 201, regradeDto(compositeStore(), created));
});

route("PUT", "/regrades/:id", async (req, res, params) => {
  const body = await readJson(req);
  const updated = mutate((store) => {
    const item = store.regrades.find((regrade) => regrade.id === params.id);
    if (!item) return null;
    Object.assign(item, {
      status: body.status ?? item.status,
      teacherNote: body.teacherNote ?? item.teacherNote,
      newScore: body.newScore !== undefined ? toNumber(body.newScore) : item.newScore,
      updatedAt: nowIso(),
    });
    return item;
  });
  if (!updated) return error(res, 404, "Regrade request not found");
  json(res, 200, regradeDto(compositeStore(), updated));
});

route("POST", "/regrades/:id/approve", async (req, res, params, user) => {
  const { newScore, teacherNote } = await readJson(req);
  const updated = mutate((store) => {
    const item = store.regrades.find((regrade) => regrade.id === params.id);
    if (!item) return null;
    const grading = store.gradings.find((entry) => entry.submissionId === item.submissionId);
    if (grading) {
      grading.finalTotalScore = toNumber(newScore, item.requestedScore);
      grading.status = "teacher_reviewed";
      grading.teacherId = user.id;
      grading.finalFeedback = teacherNote || grading.finalFeedback || grading.overallFeedback;
      grading.updatedAt = nowIso();
    }
    item.status = "approved";
    item.teacherNote = teacherNote || "";
    item.newScore = toNumber(newScore, item.requestedScore);
    item.updatedAt = nowIso();
    return item;
  });
  if (!updated) return error(res, 404, "Regrade request not found");
  publishSubmissionStatus(updated.submissionId);
  json(res, 200, regradeDto(compositeStore(), updated));
});

route("POST", "/regrades/:id/reject", async (req, res, params) => {
  const { teacherNote } = await readJson(req);
  const updated = mutate((store) => {
    const item = store.regrades.find((regrade) => regrade.id === params.id);
    if (!item) return null;
    item.status = "rejected";
    item.teacherNote = teacherNote || "";
    item.updatedAt = nowIso();
    return item;
  });
  if (!updated) return error(res, 404, "Regrade request not found");
  publishSubmissionStatus(updated.submissionId);
  json(res, 200, regradeDto(compositeStore(), updated));
});

listenService({
  name: "grading-service",
  port: Number(process.env.GRADING_SERVICE_PORT || 8015),
  host: process.env.GRADING_SERVICE_HOST || "127.0.0.1",
  routes,
});
