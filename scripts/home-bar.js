#!/usr/bin/env node
/**
 * home-bar.js — the homepage's and /add-meeting/'s top bar. Since 2026-12-17 every page wears the one header
 * (scripts/header/header.js, the map pages' bar); this file only keeps its name for fix-nav.js and hands over.
 *
 * Usage: node scripts/home-bar.js           stamp the header on both pages
 *        node scripts/home-bar.js --check   change nothing; exit 1 if either page's header is out of date
 */
const fs = require("fs");
const path = require("path");
const header = require("./header/header.js");

const PAGES = ["index.html", "add-meeting/index.html"];
const stamp = (html) => header.stamp(html, "en");

module.exports = { PAGES, stamp };

if (require.main === module) {
  const ROOT = path.join(__dirname, "..");
  const CHECK = process.argv.includes("--check");
  let bad = 0;
  for (const rel of PAGES) {
    const file = path.join(ROOT, rel);
    const html = fs.readFileSync(file, "utf8");
    const out = stamp(html);
    if (out === html) { console.log(`  ${rel}: header up to date`); continue; }
    if (CHECK) { console.log(`  ${rel}: header differs from scripts/header/header.js`); bad++; continue; }
    fs.writeFileSync(file, out);
    console.log(`  ${rel}: header stamped`);
  }
  if (bad) process.exit(1);
}
