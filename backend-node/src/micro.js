import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const gatewayPort = process.env.GATEWAY_PORT || "8000";
const gatewayHost = process.env.GATEWAY_HOST || process.env.APP_HOST || "0.0.0.0";
const serviceHost = process.env.MICRO_SERVICE_HOST || "127.0.0.1";
const ports = {
  auth: process.env.AUTH_SERVICE_PORT || "8011",
  user: process.env.USER_SERVICE_PORT || "8012",
  rubric: process.env.RUBRIC_SERVICE_PORT || "8013",
  submission: process.env.SUBMISSION_SERVICE_PORT || "8014",
  grading: process.env.GRADING_SERVICE_PORT || "8015",
  fileStorage: process.env.FILE_STORAGE_SERVICE_PORT || "8016",
  notification: process.env.NOTIFICATION_SERVICE_PORT || "8017",
  payment: process.env.PAYMENT_SERVICE_PORT || "8018",
};

const serviceDefs = [
  ["auth-service", "src/services/authService.js", "AUTH", ports.auth],
  ["user-service", "src/services/userService.js", "USER", ports.user],
  ["rubric-service", "src/services/rubricService.js", "RUBRIC", ports.rubric],
  ["submission-service", "src/services/submissionService.js", "SUBMISSION", ports.submission],
  ["grading-service", "src/services/gradingService.js", "GRADING", ports.grading],
  ["file-storage-service", "src/services/fileStorageService.js", "FILE_STORAGE", ports.fileStorage],
  ["notification-service", "src/services/notificationService.js", "NOTIFICATION", ports.notification],
  ["payment-service", "src/services/paymentService.js", "PAYMENT", ports.payment],
];
const children = [];

function serviceDataFile(name) {
  const dbName = name.replace("-service", "");
  return process.env.DATABASE_DIR ? path.join(process.env.DATABASE_DIR, `${dbName}.json`) : `data/${dbName}.json`;
}

function start(name, script, env) {
  const child = spawn(node, [script], {
    cwd: rootDir,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  children.push(child);
  child.stdout.on("data", (chunk) => process.stdout.write(`[${name}] ${chunk}`));
  child.stderr.on("data", (chunk) => process.stderr.write(`[${name}] ${chunk}`));
  child.on("exit", (code, signal) => {
    console.log(`[${name}] exited code=${code ?? ""} signal=${signal ?? ""}`);
    shutdown(code || 1);
  });
}

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

for (const [name, script, prefix, port] of serviceDefs) {
  start(name, script, {
    [`${prefix}_SERVICE_PORT`]: port,
    [`${prefix}_SERVICE_HOST`]: serviceHost,
    SERVICE_NAME: name,
    DATA_FILE: serviceDataFile(name),
  });
}

start("api-gateway", "src/gateway.js", {
  GATEWAY_PORT: gatewayPort,
  GATEWAY_HOST: gatewayHost,
  AUTH_SERVICE_URL: `http://${serviceHost}:${ports.auth}`,
  USER_SERVICE_URL: `http://${serviceHost}:${ports.user}`,
  RUBRIC_SERVICE_URL: `http://${serviceHost}:${ports.rubric}`,
  SUBMISSION_SERVICE_URL: `http://${serviceHost}:${ports.submission}`,
  GRADING_SERVICE_URL: `http://${serviceHost}:${ports.grading}`,
  FILE_STORAGE_SERVICE_URL: `http://${serviceHost}:${ports.fileStorage}`,
  NOTIFICATION_SERVICE_URL: `http://${serviceHost}:${ports.notification}`,
  PAYMENT_SERVICE_URL: `http://${serviceHost}:${ports.payment}`,
  SERVICE_NAME: "api-gateway",
});

console.log(
  [
    `Microservice MVP booting: gateway=:${gatewayPort}`,
    `auth=:${ports.auth}`,
    `user=:${ports.user}`,
    `rubric=:${ports.rubric}`,
    `submission=:${ports.submission}`,
    `grading=:${ports.grading}`,
    `file-storage=:${ports.fileStorage}`,
    `notification=:${ports.notification}`,
    `payment=:${ports.payment}`,
  ].join(", "),
);
