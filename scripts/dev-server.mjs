// Local development server. Serves the repository root with Cache-Control:
// no-cache so the browser always revalidates, which plain
// `python3 -m http.server` does not do and stale edits are the result.
// Node built-ins only. Not used in production; GitHub Pages serves the site.

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)).replace(/[/\\]+$/, "");
const port = Number(process.argv[2]) || 8000;

const types = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".stl": "model/stl",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json"
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Cache-Control": "no-cache",
    ...headers
  });
  res.end(body);
}

function log(req, method, pathname, status) {
  console.log(
    `${req.socket.remoteAddress} - - [${new Date().toUTCString()}] "${method} ${pathname} HTTP/1.1" ${status} -`
  );
}

const plain = { "Content-Type": "text/plain; charset=utf-8" };

const server = createServer(async (req, res) => {
  const method = req.method;
  if (method !== "GET" && method !== "HEAD") {
    send(res, 405, "Method not allowed", plain);
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    send(res, 400, "Bad request", plain);
    log(req, method, req.url, 400);
    return;
  }

  // Resolve inside the repository root only.
  const target = normalize(join(root, pathname));
  if (target !== root && !target.startsWith(root + sep)) {
    send(res, 403, "Forbidden", plain);
    log(req, method, pathname, 403);
    return;
  }

  let file = target;
  try {
    const info = await stat(file);
    if (info.isDirectory()) file = join(file, "index.html");
  } catch {
    send(res, 404, "Not found", plain);
    log(req, method, pathname, 404);
    return;
  }

  try {
    const body = await readFile(file);
    const type = types[extname(file).toLowerCase()] || "application/octet-stream";
    send(res, 200, method === "HEAD" ? undefined : body, {
      "Content-Type": type,
      "Content-Length": body.length
    });
    log(req, method, pathname, 200);
  } catch {
    send(res, 404, "Not found", plain);
    log(req, method, pathname, 404);
  }
});

server.listen(port, () => {
  console.log(`dev server on http://localhost:${port}/ (no-cache, serving ${root})`);
});
