import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFiles } from "./env.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
loadEnvFiles(rootDir);

function resolveLocalPath(value, fallback) {
  if (!value) return fallback;
  return path.isAbsolute(value) ? value : path.resolve(rootDir, value);
}

export const config = {
  appName: "GradeMind Node Backend",
  env: process.env.APP_ENV || "development",
  host: process.env.APP_HOST || "0.0.0.0",
  port: Number(process.env.APP_PORT || process.env.PORT || 8000),
  jwtSecret: process.env.JWT_SECRET || "dev-change-me-before-staging",
  accessTokenTtlSeconds: Number(process.env.ACCESS_TOKEN_TTL_SECONDS || 3600),
  dataFile: resolveLocalPath(process.env.DATA_FILE, path.join(rootDir, "data", "db.json")),
  uploadDir: resolveLocalPath(process.env.UPLOAD_DIR, path.join(rootDir, "uploads")),
  aiProvider: process.env.AI_PROVIDER || "auto",
  openAiBaseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  openAiApiKey: process.env.OPENAI_API_KEY || "",
  openAiModel: process.env.OPENAI_MODEL || process.env.DEFAULT_MODEL || "gpt-4o-mini",
  anthropicBaseUrl: process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com/v1",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
  anthropicModel: process.env.ANTHROPIC_MODEL || process.env.DEFAULT_MODEL || "claude-3-5-sonnet-latest",
  enableRealAi: String(process.env.ENABLE_REAL_AI || "").toLowerCase() === "true",
  queueConcurrency: Number(process.env.QUEUE_CONCURRENCY || 2),
  queueRetryLimit: Number(process.env.QUEUE_RETRY_LIMIT || 2),
  queueRetryBackoffMs: Number(process.env.QUEUE_RETRY_BACKOFF_MS || 1500),
  autoApproveThreshold: Number(process.env.AUTO_APPROVE_THRESHOLD || 0.8),
  teacherReviewThreshold: Number(process.env.TEACHER_REVIEW_THRESHOLD || 0.5),
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:5173,http://localhost:4173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
