const fs = require("fs");
const path = require("path");

const site = path.join(__dirname, "..", "site");
const bundlePath = path.join(site, "assets", "bundle.js");
let s = fs.readFileSync(bundlePath, "utf8");

const swaps = [
  ['const logoAsset = "./assets/dls-logo.png";', 'const logoAsset = "./assets/dls-logo.png"; const logoAssetLight = "./assets/dls-logo-light.png";'],
  ["children: useAsset ? /*#__PURE__*/", "children: true ? /*#__PURE__*/"],
  ["src: logoAsset,", "src: light || !useAsset ? logoAssetLight : logoAsset,"],
];

if (s.includes("logoAssetLight")) {
  console.log("bundle already patched");
} else {
  for (const [from, to] of swaps) {
    if (!s.includes(from)) throw new Error("not found: " + from);
    s = s.replace(from, to);
  }
  fs.writeFileSync(bundlePath, s);
  console.log("bundle patched");
}

const html = fs.readFileSync(path.join(site, "index.html"), "utf8");
const css = html.match(/[^}]*(dark-page|scrolled|site-header)[^{]*\{[^}]*\}/g) || [];
css.slice(0, 20).forEach((rule) => console.log(rule.trim().slice(0, 220)));
console.log((html.match(/<link[^>]*rel="(icon|apple-touch-icon)"[^>]*>/g) || []).join("\n") || "no favicon link");
