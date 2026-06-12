import { id, nowIso } from "./utils.js";

function confidenceLevel(score) {
  if (score >= 0.8) return "high";
  if (score >= 0.5) return "medium";
  return "low";
}

export function runMockPipeline(store, submission) {
  submission.status = "processing";
  submission.ocrText = "Bài làm đã được OCR mô phỏng cho MVP. Học sinh trình bày các bước giải chính.";
  submission.confidence = 0.82;

  const exam = store.exams.find((item) => item.id === submission.examId);
  const rubric = store.rubrics.find((item) => item.id === exam?.rubricId);
  const criteria = rubric?.criteria?.length
    ? rubric.criteria
    : [{ id: id("criteria"), content: "Đáp án đúng", maxScore: exam?.maxScore || 10 }];

  const scores = criteria.map((criterion, index) => {
    const ratio = index % 3 === 0 ? 0.8 : 1;
    return {
      criteriaId: criterion.id,
      score: Math.round(criterion.maxScore * ratio * 100) / 100,
      maxScore: criterion.maxScore,
      feedback: ratio === 1 ? "Đúng theo rubric." : "Cần trình bày rõ hơn ở bước này.",
      confidence: confidenceLevel(ratio),
    };
  });
  const totalScore = Math.min(
    exam?.maxScore || scores.reduce((sum, item) => sum + item.maxScore, 0),
    Math.round(scores.reduce((sum, item) => sum + item.score, 0) * 100) / 100,
  );

  const existing = store.gradings.find((item) => item.submissionId === submission.id);
  const grading = existing || {
    id: id("grading"),
    submissionId: submission.id,
    annotations: [],
    status: "ai_generated",
    createdAt: nowIso(),
  };
  Object.assign(grading, {
    totalScore,
    maxScore: exam?.maxScore || scores.reduce((sum, item) => sum + item.maxScore, 0),
    scores,
    overallFeedback:
      "Bài làm có các bước chính tương đối đầy đủ. Em nên ghi rõ lập luận ở những bước bị trừ điểm để tránh mất điểm trình bày.",
    confidence: "high",
    updatedAt: nowIso(),
  });
  if (!existing) store.gradings.push(grading);
  submission.status = "graded";
  return grading;
}
