import { publicUrl, toNumber } from "../lib/utils.js";

export function requireOwnership(user, resource, field = "teacherId") {
  return resource && resource[field] === user.id && !resource.deletedAt;
}

export function classDto(store, item) {
  return {
    id: item.id,
    name: item.name,
    subject: item.subject,
    grade: item.grade,
    school_year: item.school_year,
    teacherId: item.teacherId,
    studentCount: store.enrollments.filter((enrollment) => enrollment.classId === item.id && !enrollment.deletedAt).length,
    createdAt: item.createdAt,
  };
}

export function studentDto(item) {
  return {
    id: item.id,
    name: item.name,
    email: item.email || "",
    student_code: item.student_code || item.studentCode || "",
  };
}

export function examDto(store, item) {
  const rubric = store.rubrics.find((rubricItem) => rubricItem.id === item.rubricId);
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
    submissionCount: store.submissions.filter((submission) => submission.examId === item.id || submission.assessment_id === item.id).length,
    createdAt: item.createdAt,
  };
}

export function submissionDto(store, req, item) {
  const student = store.students.find((studentItem) => studentItem.id === item.studentId);
  const images = (item.images || []).map((storedName) => publicUrl(req, `/uploads/${storedName}`));
  return {
    id: item.id,
    examId: item.examId,
    assessment_id: item.examId,
    studentId: item.studentId,
    studentName: student?.name || "Chua gan",
    images,
    status: item.status,
    ocrText: item.ocrText,
    confidence: item.confidence,
    reviewDecision: item.reviewDecision,
    processing: item.processing || null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt || item.createdAt,
  };
}

export function gradingDto(store, grading) {
  const submission = store.submissions.find((submissionItem) => submissionItem.id === grading.submissionId);
  const exam = store.exams.find((examItem) => examItem.id === submission?.examId);
  const rubric = store.rubrics.find((rubricItem) => rubricItem.id === exam?.rubricId);
  return {
    id: grading.id,
    submissionId: grading.submissionId,
    totalScore: grading.finalTotalScore ?? grading.totalScore,
    ai_total_score: grading.totalScore,
    final_total_score: grading.finalTotalScore ?? grading.totalScore,
    maxScore: grading.maxScore,
    scores: grading.scores || [],
    step_scores: (grading.scores || []).map((score) => {
      const criterion = rubric?.criteria?.find((item) => item.id === score.criteriaId);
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
    numericConfidence: grading.numericConfidence,
    aiProvider: grading.aiProvider,
    status: grading.status,
    createdAt: grading.createdAt,
    updatedAt: grading.updatedAt,
  };
}

export function findStudentProfileForUser(store, user) {
  if (!user || user.role !== "student") return null;
  return store.students.find(
    (student) =>
      !student.deletedAt &&
      (student.userId === user.id || (student.email && student.email.toLowerCase() === user.email.toLowerCase())),
  );
}

export function regradeDto(store, regrade) {
  const student = store.students.find((item) => item.id === regrade.studentId);
  const exam = store.exams.find((item) => item.id === regrade.examId);
  const grading = store.gradings.find((item) => item.submissionId === regrade.submissionId);
  return {
    id: regrade.id,
    submissionId: regrade.submissionId,
    studentId: regrade.studentId,
    studentName: student?.name || "Chua gan",
    examId: regrade.examId,
    examTitle: exam?.title || exam?.name || "Bai kiem tra",
    originalScore: regrade.originalScore ?? grading?.finalTotalScore ?? grading?.totalScore ?? 0,
    requestedScore: regrade.requestedScore,
    reason: regrade.reason,
    description: regrade.description,
    status: regrade.status,
    teacherNote: regrade.teacherNote || "",
    newScore: regrade.newScore,
    createdAt: regrade.createdAt,
    updatedAt: regrade.updatedAt,
  };
}

export function gradebookRows(store, examId) {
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
        studentName: student?.name || "Chua gan",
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

export function studentGradebook(store, studentId) {
  const entries = store.exams.flatMap((exam) => gradebookRows(store, exam.id)).filter((row) => row.studentId === studentId);
  const student = store.students.find((item) => item.id === studentId);
  const overallAverage = entries.length ? Math.round((entries.reduce((sum, row) => sum + row.score, 0) / entries.length) * 100) / 100 : 0;
  return {
    studentId,
    studentName: student?.name || "Hoc sinh",
    entries,
    overallAverage,
    totalExams: entries.length,
  };
}

export function toScoreTotal(scores) {
  return (scores || []).reduce((sum, score) => sum + toNumber(score.score), 0);
}
