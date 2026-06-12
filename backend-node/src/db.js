import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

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
};

let state;

export function loadDb() {
  fs.mkdirSync(path.dirname(config.dataFile), { recursive: true });
  if (!fs.existsSync(config.dataFile)) {
    state = structuredClone(emptyDb);
    saveDb();
    return state;
  }
  const parsed = JSON.parse(fs.readFileSync(config.dataFile, "utf8"));
  state = { ...structuredClone(emptyDb), ...parsed };
  return state;
}

export function db() {
  if (!state) return loadDb();
  return state;
}

export function saveDb() {
  fs.writeFileSync(config.dataFile, `${JSON.stringify(state, null, 2)}\n`);
}

export function mutate(fn) {
  const result = fn(db());
  saveDb();
  return result;
}

export function seedIfEmpty() {
  mutate((store) => {
    if (store.users.length) return;
  });
}
