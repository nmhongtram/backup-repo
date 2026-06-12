import { config } from "../config/config.js";
import { callRealAiPipeline, configuredAiProviders, realAiAvailable } from "./aiProviders.js";
import { id } from "../lib/utils.js";

function confidenceLevel(score) {
  if (score >= 0.8) return "high";
  if (score >= 0.5) return "medium";
  return "low";
}

function mockOcrText(exam, imageCount) {
  const title = exam?.title || exam?.name || "bai kiem tra";
  return [
    `OCR mock for ${title}.`,
    `Detected ${imageCount} uploaded page(s).`,
    "Hoc sinh trinh bay du cac buoc giai chinh, co mot vai cho can bo sung lap luan.",
  ].join(" ");
}

function buildMockScores(exam, rubric) {
  const criteria = rubric?.criteria?.length
    ? rubric.criteria
    : [{ id: id("criteria"), content: "Tong bai", maxScore: Number(exam?.maxScore || 10) }];

  return criteria.map((criterion, index) => {
    const ratio = index % 4 === 0 ? 0.72 : index % 3 === 0 ? 0.84 : 0.94;
    return {
      criteriaId: criterion.id,
      score: Math.round(Number(criterion.maxScore || 0) * ratio * 100) / 100,
      maxScore: Number(criterion.maxScore || 0),
      feedback:
        ratio >= 0.9
          ? "Dap ung rubric tot."
          : ratio >= 0.8
            ? "Dung huong, can trinh bay ro hon."
            : "Co y dung nhung thieu mot vai y chinh hoac lap luan chua chat.",
      confidence: confidenceLevel(ratio),
    };
  });
}

function summarizeFeedback(scores) {
  const lowConfidenceCount = scores.filter((score) => score.confidence === "low").length;
  if (lowConfidenceCount >= 2) return "Bai lam co mot so y dung nhung can giao vien xem lai do confidence thap o nhieu tieu chi.";
  if (lowConfidenceCount === 1) return "Bai lam kha on, chi can giao vien xem nhanh tieu chi co confidence thap.";
  return "Bai lam on dinh theo rubric, co the auto approve neu khong co mismatch tong diem.";
}

function mockProviderSummary() {
  return {
    mode: "mock",
    ocrProvider: "mock-vision",
    gradingProvider: "mock-sonnet",
    feedbackProvider: "mock-sonnet",
    configuredProviders: configuredAiProviders(),
  };
}

function criteriaFor(exam, rubric) {
  return rubric?.criteria?.length
    ? rubric.criteria
    : [{ id: id("criteria"), content: "Tong bai", maxScore: Number(exam?.maxScore || 10) }];
}

function clampScore(score, maxScore) {
  const value = Number(score);
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.max(0, Math.min(Number(maxScore || 0), value)) * 100) / 100;
}

function normalizeConfidence(value) {
  if (value === "high" || value === "medium" || value === "low") return value;
  const numeric = Number(value);
  if (Number.isFinite(numeric)) return confidenceLevel(numeric);
  return "medium";
}

function normalizeAiResult({ ai, exam, rubric }) {
  const criteria = criteriaFor(exam, rubric);
  const byId = new Map((ai.result?.scores || []).map((score) => [String(score.criteriaId), score]));
  const scores = criteria.map((criterion) => {
    const aiScore = byId.get(String(criterion.id)) || {};
    const maxScore = Number(criterion.maxScore || 0);
    return {
      criteriaId: criterion.id,
      score: clampScore(aiScore.score, maxScore),
      maxScore,
      feedback: String(aiScore.feedback || "AI da cham theo rubric, can giao vien xem lai neu confidence thap."),
      confidence: normalizeConfidence(aiScore.confidence),
    };
  });
  const totalScore = Math.min(
    Number(exam?.maxScore || scores.reduce((sum, score) => sum + score.maxScore, 0)),
    Math.round(scores.reduce((sum, score) => sum + score.score, 0) * 100) / 100,
  );
  return {
    provider: ai.provider,
    ocrText: String(ai.result?.ocrText || ""),
    ocrConfidence: Math.max(0, Math.min(1, Number(ai.result?.ocrConfidence || 0.5))),
    gradingConfidence: Math.max(0, Math.min(1, Number(ai.result?.gradingConfidence || 0.5))),
    totalScore,
    maxScore: Number(exam?.maxScore || scores.reduce((sum, score) => sum + score.maxScore, 0)),
    scores,
    overallFeedback: String(ai.result?.overallFeedback || summarizeFeedback(scores)),
  };
}

export async function runGradingPipeline({ submission, exam, rubric, imagePaths = [] }) {
  if (realAiAvailable()) {
    const ai = await callRealAiPipeline({ submission, exam, rubric, imagePaths });
    if (ai) return normalizeAiResult({ ai, exam, rubric });
  }

  const scores = buildMockScores(exam, rubric);
  const totalScore = Math.min(
    Number(exam?.maxScore || 10),
    Math.round(scores.reduce((sum, score) => sum + score.score, 0) * 100) / 100,
  );
  const ocrConfidence = imagePaths.length > 1 ? 0.78 : 0.86;
  const gradingConfidence =
    scores.reduce(
      (sum, score) => sum + (score.confidence === "high" ? 0.9 : score.confidence === "medium" ? 0.65 : 0.35),
      0,
    ) / Math.max(scores.length, 1);

  return {
    provider: mockProviderSummary(),
    ocrText: mockOcrText(exam, imagePaths.length || submission.images?.length || 1),
    ocrConfidence,
    gradingConfidence: Math.round(gradingConfidence * 100) / 100,
    totalScore,
    maxScore: Number(exam?.maxScore || scores.reduce((sum, score) => sum + score.maxScore, 0)),
    scores,
    overallFeedback: summarizeFeedback(scores),
  };
}
