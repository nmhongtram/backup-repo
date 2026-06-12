import { config } from "../config/config.js";

function confidenceToNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value === "high") return 0.9;
  if (value === "medium") return 0.65;
  if (value === "low") return 0.35;
  return 0.5;
}

export function routeConfidence({ exam, rubric, scores, ocrConfidence, gradingConfidence }) {
  const rubricTotal = (rubric?.criteria || []).reduce((sum, criterion) => sum + Number(criterion.maxScore || 0), 0);
  const examTotal = Number(exam?.maxScore || exam?.total_score || rubricTotal || 10);
  const totalMismatch = rubricTotal > 0 && Math.abs(rubricTotal - examTotal) > 0.001;
  const scoreConfidence = scores.length
    ? scores.reduce((sum, score) => sum + confidenceToNumber(score.confidence), 0) / scores.length
    : confidenceToNumber(gradingConfidence);
  const combinedConfidence = Math.round((((ocrConfidence || 0.6) * 0.4) + (scoreConfidence * 0.6)) * 100) / 100;

  if (totalMismatch) {
    return {
      combinedConfidence,
      decision: "hold",
      label: "Rubric mismatch",
      submissionStatus: "hold",
      gradingStatus: "needs_review",
    };
  }

  if (combinedConfidence >= config.autoApproveThreshold) {
    return {
      combinedConfidence,
      decision: "auto_approved",
      label: "Auto approved",
      submissionStatus: "graded",
      gradingStatus: "teacher_approved",
    };
  }

  if (combinedConfidence >= config.teacherReviewThreshold) {
    return {
      combinedConfidence,
      decision: "teacher_review",
      label: "Teacher review required",
      submissionStatus: "needs_review",
      gradingStatus: "needs_review",
    };
  }

  return {
    combinedConfidence,
    decision: "hold",
    label: "Low confidence hold",
    submissionStatus: "hold",
    gradingStatus: "needs_review",
  };
}
