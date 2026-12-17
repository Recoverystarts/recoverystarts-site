// stamp.mjs — put the one header (header.js) on every page of the site, English and every built language, and keep
// each page's 🌐 (its languages are read from the 🌐 the page already has). Also takes the Recovery Einstein link out of
// the footer's Connect column. Running it twice changes nothing.
// node scripts/header/stamp.mjs [--check]   --check: change nothing, exit 1 if any page would change
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { LANGS } from "../i18n/lib.mjs";
import { stampGlobe } from "../i18n/globe.mjs";
import { flip } from "../i18n/rtl.mjs";

const require = createRequire(import.meta.url);
const { stamp } = require("./header.js");
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "..");
const CHECK = process.argv.includes("--check");
const SKIP = new Set(["node_modules", ".git", "dist", "functions", "scripts", "tests", "assets", "data", "i18n", "rs-feedback"]);

const pages = [];
(function walk(dir) {
  for (const n of fs.readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = path.join(dir, n);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (n.endsWith(".html")) pages.push(p);
  }
})(ROOT);

// the footer's links to Recovery Einstein and to its download page (Connect column), in any language: the /download/
// page was Recovery Einstein's and is gone (Derick, 2026-12-17; _redirects sends it to /maps/)
export const unEinstein = (html) => html.replace(/<li><a href="https:\/\/app\.recoverystarts\.com\/[^"]*"[^>]*>[^<]*<\/a><\/li>/g, "").replace(/<li><a href="(?:\/[a-z]{2})?\/download\/"[^>]*>[^<]*<\/a><\/li>/g, "");

let changed = 0, stamped = 0;
const bad = [];
for (const file of pages) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const first = rel.split("/")[0];
  const lang = LANGS[first] && first !== "en" && rel.includes("/") ? first : "en";
  const html = fs.readFileSync(file, "utf8");
  if (!/<nav class="nav">|<header class="rsn rsn-site/.test(html)) continue;
  stamped++;
  // the page's languages, from the 🌐 it has (old or new): { code: url }
  const g = (html.match(/<details class="(?:rs-globe|rsn-drop rsn-globe)">[\s\S]*?<\/details>/) || [""])[0];
  const avail = {};
  for (const m of g.matchAll(/<a (?:class="hl" )?href="([^"]*)" data-hl="([^"]*)"/g)) avail[m[2]] = m[1];
  if (g) avail[lang] = lang === "en" ? "/" + rel.replace(/(^|\/)index\.html$/, "$1") : "/" + rel.replace(/(^|\/)index\.html$/, "$1");
  let out = stamp(html, lang, rel);
  if (Object.keys(avail).length > 1) out = stampGlobe(out, lang, avail);
  out = unEinstein(out);
  // a right-to-left page: the header's style block mirrored, as build.mjs's rtlPage does for every <style>
  if (LANGS[lang]?.dir === "rtl") out = out.replace(/(<style id="rsn-css">)([\s\S]*?)(<\/style>)/, (m, a, css, b) => (css.includes("/*rtl*/") ? m : a + "/*rtl*/" + flip(css) + b));
  if (!/<header class="rsn rsn-site/.test(out) || /<nav class="nav">/.test(out) || /rs-bb/.test(out.replace(/<style[\s\S]*?<\/style>/g, ""))) bad.push(rel);
  if (out !== html) { changed++; if (!CHECK) fs.writeFileSync(file, out); }
}
if (bad.length) { console.error("not stamped cleanly:\n  " + bad.join("\n  ")); process.exit(1); }
console.log(`header: ${changed} of ${stamped} page(s) ${CHECK ? "would change" : "changed"}`);
if (CHECK && changed) process.exit(1);
