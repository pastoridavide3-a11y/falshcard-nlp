// Minimal zero-dependency static file server.
//
// Serves the frontend from public/ and the question data from data/.
// Everything else (sessions, statistics, progress) lives in the browser's
// localStorage, so this server never needs to write anything.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, 'Not found');
    const ext = path.extname(filePath).toLowerCase();
    send(res, 200, data, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  });
}

// Resolve a URL path inside a root directory, refusing anything that would
// escape it (directory traversal).
function resolveWithin(root, urlPath) {
  const resolved = path.join(root, path.normalize(decodeURIComponent(urlPath)));
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  let pathname = url.pathname === '/' ? '/index.html' : url.pathname;

  const root = pathname.startsWith('/data/') ? DATA_DIR : PUBLIC_DIR;
  const rel = pathname.startsWith('/data/') ? pathname.slice('/data'.length) : pathname;

  const filePath = resolveWithin(root, rel);
  if (!filePath) return send(res, 403, 'Forbidden');
  serveFile(res, filePath);
});

server.listen(PORT, () => {
  console.log(`Flashcard Trainer running at http://localhost:${PORT}`);
});
