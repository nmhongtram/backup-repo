import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const config = {
  appName: "GradeMind Node Backend",
  env: process.env.APP_ENV || "development",
  host: process.env.APP_HOST || "0.0.0.0",
  port: Number(process.env.APP_PORT || process.env.PORT || 8000),
  jwtSecret: process.env.JWT_SECRET || "dev-change-me-before-staging",
  accessTokenTtlSeconds: Number(process.env.ACCESS_TOKEN_TTL_SECONDS || 3600),
  dataFile: process.env.DATA_FILE || path.join(rootDir, "data", "db.json"),
  uploadDir: process.env.UPLOAD_DIR || path.join(rootDir, "uploads"),
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:5173,http://localhost:4173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
