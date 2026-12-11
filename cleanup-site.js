/**
 * Convert Chrome "Save Page As" Emergent preview dump into a clean working static site.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC_HTML = fs
  .readdirSync(ROOT)
  .find((f) => f.endsWith(".html") && f !== "index.html" && !f.startsWith("cleanup"));
const SRC_DIR = fs
  .readdirSync(ROOT)
  .find((d) => d.endsWith("_files") && fs.statSync(path.join(ROOT, d)).isDirectory());

if (!SRC_HTML || !SRC_DIR) {
  console.error("Could not find saved HTML / _files folder");
  process.exit(1);
}

const OUT_DIR = path.join(ROOT, "site");
const ASSETS = path.join(OUT_DIR, "assets");
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(ASSETS, { recursive: true });

let html = fs.readFileSync(path.join(ROOT, SRC_HTML), "utf8");

// --- Copy assets ---
const photoNames = fs
  .readdirSync(path.join(ROOT, SRC_DIR))
  .filter((n) => n.startsWith("photo-"));

for (const name of photoNames) {
  fs.copyFileSync(
    path.join(ROOT, SRC_DIR, name),
    path.join(ASSETS, `${name}.jpg`)
  );
}

fs.copyFileSync(
  path.join(ROOT, SRC_DIR, "bundle.js.download"),
  path.join(ASSETS, "bundle.js")
);

// Extra assets that may not be in the Chrome save (About studio + brand logo)
const EXTRA = [
  {
    url: "https://images.unsplash.com/photo-1684397666746-27f696b73765?crop=entropy&cs=srgb&fm=jpg&q=85",
    file: "photo-1684397666746-27f696b73765.jpg",
  },
  {
    url: "https://customer-assets-0z36b82j.emergentagent.net/job_dls-atelier--1hj9sz9l/artifacts/cb87277e4b821707_dls-logo-DrE6PzbE.png",
    file: "dls-logo.png",
  },
];

function ensureExtraAssetsSync() {
  for (const item of EXTRA) {
    const dest = path.join(ASSETS, item.file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) continue;
    const cached = path.join(ROOT, SRC_DIR, item.file.replace(/\.jpg$/, ""));
    const cachedAlt = path.join(ROOT, SRC_DIR, item.file);
    if (fs.existsSync(cachedAlt)) {
      fs.copyFileSync(cachedAlt, dest);
      continue;
    }
    if (fs.existsSync(cached)) {
      fs.copyFileSync(cached, dest);
      continue;
    }
    // Best-effort sync download via child_process curl/powershell if missing
    try {
      const { execFileSync } = require("child_process");
      execFileSync(
        "powershell",
        [
          "-NoProfile",
          "-Command",
          `Invoke-WebRequest -Uri '${item.url}' -OutFile '${dest}' -UseBasicParsing`,
        ],
        { stdio: "inherit" }
      );
      console.log("Downloaded", item.file);
    } catch (err) {
      console.warn("Could not fetch", item.file, err.message);
    }
  }
}

ensureExtraAssetsSync();

// Optional fonts stylesheet (Inter leftover); keep for completeness
const css2 = path.join(ROOT, SRC_DIR, "css2");
if (fs.existsSync(css2)) {
  fs.copyFileSync(css2, path.join(ASSETS, "fonts.css"));
}

// Patch bundle: local images + strip noisy VE attributes from runtime (cosmetic)
let bundle = fs.readFileSync(path.join(ASSETS, "bundle.js"), "utf8");

const unsplashToLocal = {
  "https://images.unsplash.com/photo-1564078516393-cf04bd966897?crop=entropy&cs=srgb&fm=jpg&q=85":
    "./assets/photo-1564078516393-cf04bd966897.jpg",
  "https://images.unsplash.com/photo-1611048267451-e6ed903d4a38?crop=entropy&cs=srgb&fm=jpg&q=85":
    "./assets/photo-1611048267451-e6ed903d4a38.jpg",
  "https://images.unsplash.com/photo-1785402231092-859d0a6c4397?crop=entropy&cs=srgb&fm=jpg&q=85":
    "./assets/photo-1785402231092-859d0a6c4397.jpg",
  "https://images.unsplash.com/photo-1749476101623-f9e0078029c7?crop=entropy&cs=srgb&fm=jpg&q=85":
    "./assets/photo-1749476101623-f9e0078029c7.jpg",
  "https://images.unsplash.com/photo-1660796334938-cf0b03be7e6d?crop=entropy&cs=srgb&fm=jpg&q=85":
    "./assets/photo-1660796334938-cf0b03be7e6d.jpg",
};

// Also match any query-string variants for these photo IDs
for (const [remote, local] of Object.entries(unsplashToLocal)) {
  bundle = bundle.split(remote).join(local);
}
bundle = bundle.replace(
  /https:\/\/images\.unsplash\.com\/(photo-[0-9a-f-]+)[^"']*/g,
  "./assets/$1.jpg"
);
bundle = bundle.replace(
  /https:\/\/customer-assets-0z36b82j\.emergentagent\.net\/job_dls-atelier--1hj9sz9l\/artifacts\/cb87277e4b821707_dls-logo-DrE6PzbE\.png/g,
  "./assets/dls-logo.png"
);

fs.writeFileSync(path.join(ASSETS, "bundle.js"), bundle, "utf8");

// --- Rewrite HTML asset paths ---
const oldPrefixAmp = `./${SRC_DIR.replace(/&/g, "&amp;")}/`;
const oldPrefix = `./${SRC_DIR}/`;

html = html.split(oldPrefixAmp + "bundle.js.download").join("./assets/bundle.js");
html = html.split(oldPrefix + "bundle.js.download").join("./assets/bundle.js");
html = html.split(oldPrefixAmp + "css2").join("./assets/fonts.css");
html = html.split(oldPrefix + "css2").join("./assets/fonts.css");

for (const name of photoNames) {
  html = html.split(oldPrefixAmp + name).join(`./assets/${name}.jpg`);
  html = html.split(oldPrefix + name).join(`./assets/${name}.jpg`);
}

// Remove any remaining refs to the saved _files folder scripts we are dropping
html = html.split(oldPrefixAmp).join("./assets/");
html = html.split(oldPrefix).join("./assets/");

// --- Strip Emergent / analytics / tooling ---
html = html.replace(
  /<script data-emergent-overlay="">[\s\S]*?<\/script>/i,
  "<!-- emergent overlay removed -->"
);

html = html.replace(
  /<script>window\.addEventListener\("error",function\(e\)\{if\(e\.error instanceof DOMException&&e\.error\.name==="DataCloneError"[\s\S]*?<\/script>/,
  ""
);

html = html.replace(
  /<script[^>]*src="\.\/assets\/(?:emergent-main\.js\.download|array\.js\.download|recorder\.js\.download|surveys\.js\.download|posthog-recorder\.js\.download|web-vitals-with-attribution\.js\.download|dead-clicks-autocapture\.js\.download|vce[0-9a-f]+)"[^>]*>\s*<\/script>/gi,
  ""
);

html = html.replace(
  /<script[^>]*src="[^"]*(?:emergent-main|array\.js\.download|recorder\.js\.download|surveys\.js|posthog-recorder|web-vitals|dead-clicks|vce[0-9a-f]+)[^"]*"[^>]*>\s*<\/script>/gi,
  ""
);

html = html.replace(
  /<script>\s*if\(window\.self!==window\.top\)\{[\s\S]*?<\/script>/,
  "<!-- iframe visual-edit / tailwind injector removed -->"
);

html = html.replace(
  /<script type="module"[^>]*data-cf-beacon[\s\S]*?<\/script>/gi,
  ""
);

// PostHog bootstrap + init block at end of body
html = html.replace(
  /<script>\s*!\(function \(t, e\) \{[\s\S]*?posthog\.init\([\s\S]*?<\/script>/,
  "<!-- posthog removed -->"
);

// Favicon pointed at dead preview host
html = html.replace(
  /<link rel="icon"[^>]*>/i,
  ""
);

html = html.replace(/<!-- saved from url=\([0-9]+\)[^>]*-->\s*/i, "");

html = html.replace(
  /content="A product of emergent\.sh"/,
  'content="DLS Interior — Architectural craft and bespoke furniture studio in Mumbai."'
);

// Absolute preview URLs in static markup → relative paths
html = html.replace(
  /https:\/\/dls-atelier(?:-%2[Dd]|--)[a-z0-9]+\.preview\.emergentagent\.com\//gi,
  "/"
);
html = html.replace(
  /https:\/\/dls-atelier(?:-%2[Dd]|--)[a-z0-9]+\.preview\.emergentagent\.com/gi,
  ""
);

// Clean Visual Editor attributes from SSR dump
html = html.replace(
  /\s+x-(?:file-name|line-number|column|component|id|dynamic|source-type|source-var|source-path|source-editable|source-file|source-file-abs|source-line|excluded|array-item-param|array-file|array-line|array-inline)="[^"]*"/g,
  ""
);
html = html.replace(/\s+data-ve-dynamic="[^"]*"/g, "");
html = html.replace(/\s+data-emergent-[a-z-]+="[^"]*"/g, "");

// Collapse VE split numbers: 0<span style="display: contents;">1</span> → 01
html = html.replace(
  />0<span([^>]*)style="display:\s*contents;"([^>]*)>(\d+)<\/span>/gi,
  '>$3'
);
// After attribute strip, also handle bare display:contents spans
html = html.replace(
  />0<span([^>]*)>(\d+)<\/span>/gi,
  (match, attrs, num) => {
    if (/display:\s*contents/i.test(attrs) || /data-ve|x-excluded/i.test(attrs) || attrs.trim() === "") {
      // only collapse trivial wrappers; keep if attrs empty after strip
      return `>${num.padStart ? String(num).padStart(2, "0") : "0" + num}`.replace(
        /^>0(\d)$/,
        ">$1"
      );
    }
    return match;
  }
);

// Simpler reliable collapse after attr strip left: >0<span>1</span> or >0<span ...>1</span>
html = html.replace(/>0<span[^>]*>(\d+)<\/span>/gi, (m, d) => `>0${d}`);

// Drop leftover .download script tags
html = html.replace(/<script[^>]*src="\.\/assets\/[^"]*\.download"[^>]*>\s*<\/script>/gi, "");

// Keep a single deferred app bundle
if (!/src="\.\/assets\/bundle\.js"/.test(html)) {
  console.warn("WARNING: bundle.js script tag missing after cleanup");
}

const outHtml = path.join(OUT_DIR, "index.html");
fs.writeFileSync(outHtml, html, "utf8");

const serverJs = `const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT) || 4173;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json",
};

http
  .createServer((req, res) => {
    try {
      let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      if (urlPath === "/") urlPath = "/index.html";
      let filePath = path.join(root, urlPath.replace(/^\\/+/, ""));
      if (!filePath.startsWith(root)) {
        res.writeHead(403);
        return res.end("Forbidden");
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(root, "index.html");
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": mime[ext] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      fs.createReadStream(filePath).pipe(res);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  })
  .listen(port, () => {
    console.log("DLS Interior site: http://127.0.0.1:" + port);
  });
`;

fs.writeFileSync(path.join(OUT_DIR, "serve.js"), serverJs);
fs.writeFileSync(
  path.join(OUT_DIR, "package.json"),
  JSON.stringify(
    { name: "dls-interior-site", private: true, scripts: { start: "node serve.js" } },
    null,
    2
  )
);

// Sanity checks
const checks = {
  hasBundle: html.includes('src="./assets/bundle.js"'),
  hasOverlay: html.includes("data-emergent-overlay"),
  hasPosthog: html.includes("posthog.init"),
  hasCfBeacon: html.includes("data-cf-beacon"),
  hasUnsplashInHtml: html.includes("images.unsplash.com"),
  hasUnsplashInBundle: fs
    .readFileSync(path.join(ASSETS, "bundle.js"), "utf8")
    .includes("images.unsplash.com"),
  hasLocalHero: html.includes("photo-1564078516393-cf04bd966897.jpg"),
  assets: fs.readdirSync(ASSETS),
};

console.log("Wrote:", OUT_DIR);
console.log(JSON.stringify(checks, null, 2));
console.log("HTML bytes:", fs.statSync(outHtml).size);
