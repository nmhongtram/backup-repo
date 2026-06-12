import fs from "node:fs";
import path from "node:path";
import { config } from "../config/config.js";
import { db, loadDb, mutate } from "../lib/db.js";
import { createRouter, listenService } from "../lib/serviceRuntime.js";
import { error, id, json, nowIso, readJson, publicUrl } from "../lib/utils.js";

loadDb();
fs.mkdirSync(config.uploadDir, { recursive: true });

const { routes, route } = createRouter();

route("POST", "/files/presign", async (req, res) => {
  const body = await readJson(req);
  const name = `${id("upload")}-${path.basename(body.fileName || "submission.jpg")}`;
  const item = mutate((store) => {
    const file = {
      id: id("file"),
      name,
      originalName: body.fileName || name,
      contentType: body.contentType || "application/octet-stream",
      status: "pending_upload",
      createdAt: nowIso(),
    };
    store.files.push(file);
    return file;
  });
  json(res, 201, {
    fileId: item.id,
    uploadUrl: publicUrl(req, `/files/local-upload/${item.name}`),
    publicUrl: publicUrl(req, `/uploads/${item.name}`),
    storage: "local-mvp",
  });
});

route("GET", "/files", async (_req, res) => {
  json(res, 200, db().files);
});

listenService({
  name: "file-storage-service",
  port: Number(process.env.FILE_STORAGE_SERVICE_PORT || 8016),
  host: process.env.FILE_STORAGE_SERVICE_HOST || "127.0.0.1",
  routes,
  beforeRoute: async (req, res) => {
    if (!req.pathname.startsWith("/uploads/")) return false;
    const name = path.basename(req.pathname);
    const file = path.join(config.uploadDir, name);
    if (!fs.existsSync(file)) {
      error(res, 404, "File not found");
      return true;
    }
    res.writeHead(200, { "Content-Type": "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
    return true;
  },
});
