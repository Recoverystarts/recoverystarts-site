// build.cjs — write rs-shell/shell.cjs as data: node rs-shell/build.cjs <out file>. scripts/pages-dist.sh writes
// dist/rs-shell/shell.json with it at every Pages build; the map servers read that file (meeting-finder
// server/rs-shell.mjs). No dependencies: it runs in the Pages build as it is.
const fs = require("fs");
const path = require("path");
const out = process.argv[2];
if (!out) { console.error("usage: node rs-shell/build.cjs <out.json>"); process.exit(2); }
const shell = require("./shell.cjs");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ v: 1, ...shell }) + "\n");
console.log(`rs-shell: ${out} (${fs.statSync(out).size} bytes)`);
