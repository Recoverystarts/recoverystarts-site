#!/usr/bin/env node
/**
 * readings-moved.js — the reading pages live at https://12stepreflections.com (repo Recoverystarts/12stepreflections).
 * recoverystarts.com is the meeting finder; _redirects sends every reading address there with a 301.
 *
 * ROOTS: the reading folders, in English at /<root>/ and in every language at /<lang>/<root>/.
 *
 *   node scripts/readings-moved.js <dir>   rewrite links in <dir> (pages-dist.sh runs it on dist/):
 *     - href="/<root>/…" and href="/<lang>/<root>/…"            → https://12stepreflections.com/…
 *     - https://recoverystarts.com/<root>/… (and www., any lang) → https://12stepreflections.com/…
 *     - sitemap <url> entries for a reading address are dropped
 *     - the reading folders themselves are removed from <dir>, if any came back
 */
const fs = require("fs");
const path = require("path");

const HOST = "https://12stepreflections.com";
const ROOTS = [
  "12-concepts", "12-steps", "12-traditions", "aa-history", "aa-info", "aa-questions",
  "big-book", "daily-reflection", "daily-tradition", "start-here", "steps",
];
const LANGS = ["ar", "de", "es", "fa", "fr", "he", "hi", "ja", "nl", "pl", "pt", "ru", "sv", "tr"];

const ALT = ROOTS.join("|");
const LANG = `(?:(?:${LANGS.join("|")})/)?`;
const END = `(?=[/"'\\s<?#)\\]]|$)`;
// a path on this site that is a reading address: /<root>… or /<lang>/<root>…
const isReadingPath = (p) => new RegExp(`^/${LANG}(?:${ALT})${END}`).test(p);
const RELATIVE = new RegExp(`(href=["'])(/${LANG}(?:${ALT})${END})`, "g");
const ABSOLUTE = new RegExp(`https?://(?:www\\.)?recoverystarts\\.com(/${LANG}(?:${ALT})${END})`, "g");
const SITEMAP_URL = new RegExp(`\\s*<url>\\s*<loc>https?://(?:www\\.)?recoverystarts\\.com/${LANG}(?:${ALT})${END}[\\s\\S]*?</url>`, "g");

function rewrite(text, file) {
  let out = text;
  if (/sitemap[^/]*\.xml$/.test(file)) out = out.replace(SITEMAP_URL, "");
  out = out.replace(ABSOLUTE, (_, p) => HOST + p);
  if (/\.html?$/.test(file)) out = out.replace(RELATIVE, (_, a, p) => a + HOST + p);
  return out;
}

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc); else acc.push(p);
  }
  return acc;
}

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir || !fs.existsSync(dir)) { console.error("usage: node scripts/readings-moved.js <dir>"); process.exit(1); }
  let removed = 0;
  for (const l of ["", ...LANGS]) for (const r of ROOTS) {
    const p = path.join(dir, l, r);
    if (fs.existsSync(p)) { fs.rmSync(p, { recursive: true, force: true }); removed++; }
  }
  const reading = path.join(dir, "sitemap-reading.xml");
  if (fs.existsSync(reading)) { fs.rmSync(reading); removed++; }
  let changed = 0;
  for (const f of walk(dir)) {
    if (!/\.(html?|xml|txt)$/.test(f)) continue;
    const before = fs.readFileSync(f, "utf8"), after = rewrite(before, f);
    if (after !== before) { fs.writeFileSync(f, after); changed++; }
  }
  console.log(`readings-moved: ${removed} reading folder(s) removed, links to ${HOST} on ${changed} file(s)`);
}

module.exports = { HOST, ROOTS, LANGS, isReadingPath, rewrite };
