import fs from "node:fs";
import path from "node:path";
import { config } from "../config/config.js";
import { readBody, safeFilename } from "./utils.js";

function parseHeaders(raw) {
  const headers = {};
  for (const line of raw.split("\r\n")) {
    const idx = line.indexOf(":");
    if (idx > -1) headers[line.slice(0, idx).toLowerCase()] = line.slice(idx + 1).trim();
  }
  return headers;
}

function parseDisposition(value = "") {
  const out = {};
  for (const part of value.split(";")) {
    const [key, raw] = part.trim().split("=");
    if (!raw) continue;
    out[key] = raw.replace(/^"|"$/g, "");
  }
  return out;
}

export async function parseMultipart(req) {
  const contentType = req.headers["content-type"] || "";
  const boundary = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/)?.[1] || contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/)?.[2];
  if (!boundary) {
    const err = new Error("multipart/form-data boundary is required");
    err.status = 400;
    throw err;
  }

  const body = await readBody(req, 60 * 1024 * 1024);
  const delimiter = Buffer.from(`--${boundary}`);
  const fields = {};
  const files = [];
  let cursor = body.indexOf(delimiter);

  fs.mkdirSync(config.uploadDir, { recursive: true });

  while (cursor !== -1) {
    cursor += delimiter.length;
    if (body[cursor] === 45 && body[cursor + 1] === 45) break;
    if (body[cursor] === 13 && body[cursor + 1] === 10) cursor += 2;
    const next = body.indexOf(delimiter, cursor);
    if (next === -1) break;
    let part = body.subarray(cursor, next);
    if (part.subarray(-2).toString() === "\r\n") part = part.subarray(0, -2);
    const sep = part.indexOf(Buffer.from("\r\n\r\n"));
    if (sep > -1) {
      const headers = parseHeaders(part.subarray(0, sep).toString("utf8"));
      const data = part.subarray(sep + 4);
      const disposition = parseDisposition(headers["content-disposition"]);
      if (disposition.filename) {
        const originalName = safeFilename(disposition.filename);
        const storedName = `${Date.now()}-${Math.random().toString(16).slice(2)}-${originalName}`;
        const storedPath = path.join(config.uploadDir, storedName);
        fs.writeFileSync(storedPath, data);
        files.push({
          fieldName: disposition.name,
          originalName,
          storedName,
          path: storedPath,
          size: data.length,
          contentType: headers["content-type"] || "application/octet-stream",
        });
      } else if (disposition.name) {
        fields[disposition.name] = data.toString("utf8");
      }
    }
    cursor = next;
  }
  return { fields, files };
}
