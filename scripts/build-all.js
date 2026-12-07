#!/usr/bin/env node
/**
 * build-all.js — runs every generator in order; scripts/fix-nav.js (the one shared
 * nav) runs after the generators. Any step or gate that fails stops the build.
 */
const { execSync } = require("child_process");
const path = require("path");
const ROOT = path.join(__dirname, "..");

// The reading pages (Big Book, Daily Traditions, Traditions, Concepts and the rest) are built and served in
// Recoverystarts/12stepreflections now; their generators run there. This site keeps the nav on its own pages.
const STEPS = [
  ["Normalise the nav on EVERY page",      "node scripts/fix-nav.js"],
];

let n = 0;
for (const [name, cmd] of STEPS) {
  n++;
  process.stdout.write(`\n[${n}/${STEPS.length}] ${name}\n`);
  try {
    const out = execSync(cmd, { cwd: ROOT, stdio: "pipe" }).toString();
    const last = out.trim().split("\n").filter((l) => l.trim()).slice(-3);
    last.forEach((l) => console.log("   " + l.trim()));
  } catch (e) {
    console.error("\n   BUILD STOPPED — " + name + " failed:\n");
    console.error((e.stdout ? e.stdout.toString() : "") + (e.stderr ? e.stderr.toString() : ""));
    process.exit(1);
  }
}
console.log("\n" + "=".repeat(60));
console.log("  BUILD COMPLETE — every gate green.");
console.log("=".repeat(60));
