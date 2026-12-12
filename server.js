const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "site");
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
};

const isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile();

// "/" -> index.html, "/about" -> about.html, anything else must exist as-is
function resolveFile(url) {
  const urlPath = decodeURIComponent(url.split("?")[0]);
  const file = path.join(ROOT, urlPath);
  if (!file.startsWith(ROOT)) return null;
  const candidates = [file, path.join(file, "index.html"), file.replace(/[\\/]$/, "") + ".html"];
  return candidates.find(isFile);
}

http
  .createServer((req, res) => {
    const resolved = resolveFile(req.url || "/");
    if (resolved === null) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    const found = resolved !== undefined;
    const file = found ? resolved : path.join(ROOT, "index.html");

    const size = fs.statSync(file).size;
    const headers = {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-cache",
    };

    // Byte ranges let browsers stream and seek the section video
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
    if (range) {
      const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start >= size || start > end) {
        res.writeHead(416, { "Content-Range": `bytes */${size}` });
        return res.end();
      }
      res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }

    res.writeHead(found ? 200 : 404, { ...headers, "Content-Length": size });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => {
    console.log(`DLS Interior site: http://127.0.0.1:${PORT}`);
  });
