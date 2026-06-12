import fs from "node:fs";
import path from "node:path";
import { config } from "../config/config.js";

const emptyDb = {
  users: [],
  refreshTokens: [],
  classes: [],
  students: [],
  enrollments: [],
  exams: [],
  rubrics: [],
  submissions: [],
  gradings: [],
  gradeChangeLogs: [],
  regrades: [],
  files: [],
  notifications: [],
  paymentPlans: [],
  paymentSessions: [],
};

let state;
let loadedMtimeMs = 0;
const serviceStates = new Map();

function dataDir() {
  return process.env.DATABASE_DIR ? path.resolve(process.env.DATABASE_DIR) : path.dirname(config.dataFile);
}

function dataFileForService(name) {
  const normalized = String(name || "core").replace(/[^a-z0-9_-]/gi, "-").toLowerCase();
  return path.join(dataDir(), `${normalized}.json`);
}

function ensureStore(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, `${JSON.stringify(structuredClone(emptyDb), null, 2)}\n`);
  }
}

function readStore(filePath) {
  ensureStore(filePath);
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return {
    data: { ...structuredClone(emptyDb), ...parsed },
    mtimeMs: fs.statSync(filePath).mtimeMs,
  };
}

function writeStore(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
  return fs.statSync(filePath).mtimeMs;
}

export function loadDb() {
  fs.mkdirSync(path.dirname(config.dataFile), { recursive: true });
  if (!fs.existsSync(config.dataFile)) {
    state = structuredClone(emptyDb);
    saveDb();
    return state;
  }
  const parsed = JSON.parse(fs.readFileSync(config.dataFile, "utf8"));
  state = { ...structuredClone(emptyDb), ...parsed };
  loadedMtimeMs = fs.statSync(config.dataFile).mtimeMs;
  return state;
}

function reloadIfChanged() {
  if (!state || !fs.existsSync(config.dataFile)) return;
  const currentMtimeMs = fs.statSync(config.dataFile).mtimeMs;
  if (currentMtimeMs > loadedMtimeMs) loadDb();
}

export function db() {
  if (!state) return loadDb();
  reloadIfChanged();
  return state;
}

export function saveDb() {
  fs.writeFileSync(config.dataFile, `${JSON.stringify(state, null, 2)}\n`);
  loadedMtimeMs = fs.statSync(config.dataFile).mtimeMs;
}

export function mutate(fn) {
  reloadIfChanged();
  const result = fn(db());
  saveDb();
  return result;
}

export function seedIfEmpty() {
  mutate((store) => {
    if (store.users.length) return;
  });
}

export function serviceDb(name) {
  const filePath = dataFileForService(name);
  const cached = serviceStates.get(filePath);
  if (!cached) {
    const loaded = readStore(filePath);
    serviceStates.set(filePath, { filePath, state: loaded.data, mtimeMs: loaded.mtimeMs });
    return loaded.data;
  }
  const currentMtimeMs = fs.statSync(filePath).mtimeMs;
  if (currentMtimeMs > cached.mtimeMs) {
    const loaded = readStore(filePath);
    cached.state = loaded.data;
    cached.mtimeMs = loaded.mtimeMs;
  }
  return cached.state;
}

export function mutateServiceDb(name, fn) {
  const filePath = dataFileForService(name);
  const store = serviceDb(name);
  const result = fn(store);
  const cached = serviceStates.get(filePath);
  cached.mtimeMs = writeStore(filePath, store);
  return result;
}

export function serviceDataFile(name) {
  return dataFileForService(name);
}
