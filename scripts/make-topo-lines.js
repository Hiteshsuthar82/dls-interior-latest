// Generates site/assets/topo-lines.svg: soft wood-grain / contour line pattern.
const fs = require("fs");
const path = require("path");

const W = 1600;
const H = 900;
const STEP = 10;
const LEVELS = 22;

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const grid = [];
const G = 64;
for (let i = 0; i < G * G; i++) grid.push(rand());
const fade = (t) => t * t * (3 - 2 * t);
const lattice = (x, y) => grid[((y % G) + G) % G * G + ((x % G) + G) % G];
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = fade(x - xi), yf = fade(y - yi);
  const a = lattice(xi, yi), b = lattice(xi + 1, yi);
  const c = lattice(xi, yi + 1), d = lattice(xi + 1, yi + 1);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}
function field(x, y) {
  const nx = x / 620, ny = y / 380;
  return noise(nx, ny) * 0.72 + noise(nx * 1.9 + 9, ny * 1.9 + 3) * 0.22 + noise(nx * 3.7 + 1, ny * 3.7 + 7) * 0.06;
}

const cols = Math.ceil(W / STEP) + 1;
const rows = Math.ceil(H / STEP) + 1;
const v = [];
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) v.push(field(i * STEP, j * STEP));
let min = Infinity, max = -Infinity;
for (const n of v) { if (n < min) min = n; if (n > max) max = n; }
const at = (i, j) => v[j * cols + i];

const key = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1);
const paths = [];
for (let l = 1; l < LEVELS; l++) {
  const t = min + ((max - min) * l) / LEVELS;
  const segs = [];
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      const x = i * STEP, y = j * STEP;
      const lerp = (p, q) => (t - p) / (q - p);
      const pts = [];
      if ((a < t) !== (b < t)) pts.push([x + STEP * lerp(a, b), y]);
      if ((b < t) !== (c < t)) pts.push([x + STEP, y + STEP * lerp(b, c)]);
      if ((d < t) !== (c < t)) pts.push([x + STEP * lerp(d, c), y + STEP]);
      if ((a < t) !== (d < t)) pts.push([x, y + STEP * lerp(a, d)]);
      if (pts.length === 2) segs.push(pts);
      if (pts.length === 4) segs.push([pts[0], pts[1]], [pts[2], pts[3]]);
    }
  }
  const byPoint = new Map();
  segs.forEach((s, idx) => s.forEach((p) => {
    const k = key(p);
    if (!byPoint.has(k)) byPoint.set(k, []);
    byPoint.get(k).push(idx);
  }));
  const used = new Uint8Array(segs.length);
  for (let s = 0; s < segs.length; s++) {
    if (used[s]) continue;
    used[s] = 1;
    const line = [segs[s][0], segs[s][1]];
    for (const dir of [1, 0]) {
      for (;;) {
        const end = dir ? line[line.length - 1] : line[0];
        const next = (byPoint.get(key(end)) || []).find((n) => !used[n]);
        if (next === undefined) break;
        used[next] = 1;
        const [p, q] = segs[next];
        const add = key(p) === key(end) ? q : p;
        dir ? line.push(add) : line.unshift(add);
      }
    }
    if (line.length < 6) continue;
    const simplified = line.filter((_, k) => k % 2 === 0 || k === line.length - 1);
    paths.push("M" + simplified.map((p) => p[0].toFixed(0) + " " + p[1].toFixed(0)).join("L"));
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><path d="${paths.join("")}" fill="none" stroke="#d6c8b2" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" opacity=".5"/></svg>`;
const out = path.join(__dirname, "..", "site", "assets", "images", "topo-lines.svg");
fs.writeFileSync(out, svg);
console.log("wrote", out, (svg.length / 1024).toFixed(0) + "KB", paths.length, "paths");
