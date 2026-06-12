import { id } from "../lib/utils.js";

const scoreRegex = /(\d+(?:[,.]\d+)?)\s*(?:đ|diem|điểm|pts?|point)?/i;

function parseScore(text) {
  const match = text.match(scoreRegex);
  return match ? Number(match[1].replace(",", ".")) : 0;
}

export function parseRubricText(rawText) {
  const normalized = String(rawText || "").replace(/\r/g, "\n").trim();
  const questionMatches = [...normalized.matchAll(/(?:^|\n|\s)(Câu|Bài)\s*(\d+[a-zA-Z]?)\s*(?:\(([^)]*)\))?\s*[:.-]?/gi)];
  const chunks = [];

  if (questionMatches.length) {
    for (let i = 0; i < questionMatches.length; i += 1) {
      const match = questionMatches[i];
      const start = match.index + match[0].length;
      const end = questionMatches[i + 1]?.index ?? normalized.length;
      chunks.push({
        label: `${match[1]} ${match[2]}`,
        maxScore: parseScore(match[3] || ""),
        text: normalized.slice(start, end).trim(),
      });
    }
  } else {
    chunks.push({ label: "Câu 1", maxScore: 0, text: normalized });
  }

  const questions = chunks.map((chunk, qIndex) => {
    const fragments = chunk.text
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const steps = fragments
      .map((fragment, index) => ({
        id: id("step"),
        label: fragment.replace(scoreRegex, "").trim().replace(/\s{2,}/g, " ") || `Ý ${index + 1}`,
        max_score: parseScore(fragment),
      }))
      .filter((step) => step.max_score > 0);

    const fallbackSteps = steps.length ? steps : [{ id: id("step"), label: "Đáp án đúng theo rubric", max_score: chunk.maxScore || 1 }];
    const total = fallbackSteps.reduce((sum, step) => sum + step.max_score, 0);
    return {
      id: id("question"),
      label: chunk.label || `Câu ${qIndex + 1}`,
      max_score: chunk.maxScore || total,
      steps: fallbackSteps,
    };
  });

  return { questions };
}

export function toFrontendCriteria(parsed) {
  return parsed.questions.flatMap((question, qIndex) =>
    question.steps.map((step, sIndex) => ({
      id: step.id,
      order: qIndex * 100 + sIndex + 1,
      content: `${question.label}: ${step.label}`,
      maxScore: step.max_score,
      levels: [
        { score: step.max_score, description: "Đúng và đầy đủ" },
        { score: Math.round((step.max_score / 2) * 100) / 100, description: "Đúng một phần" },
        { score: 0, description: "Chưa đạt" },
      ],
    })),
  );
}
