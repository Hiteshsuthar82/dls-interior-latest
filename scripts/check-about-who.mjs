import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(root, "site/about.html"), "utf8");

const mustInclude = [
  "Who we are",
  "Mission, Vision",
  "Established in 1995",
  "about-pillars",
  "about-pillar",
  "Transforming Spaces, Enhancing Lives",
  ">Mission<",
  ">Vision<",
  ">Commitment<",
];

const mustExclude = ["Material honesty", "about-manifesto", "about-block"];

const missing = mustInclude.filter((s) => !html.includes(s));
const leftover = mustExclude.filter((s) => html.includes(s));

if (missing.length || leftover.length) {
  if (missing.length) console.error("Missing:", missing.join(", "));
  if (leftover.length) console.error("Should not appear:", leftover.join(", "));
  process.exit(1);
}

console.log("about-who pillars check passed");
