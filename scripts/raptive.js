#!/usr/bin/env node
/**
 * raptive.js — no ads on any page (2026-12-14, Derick: Raptive's gambling ads in the meeting lists), and no AdSense left.
 *   TAG below is Raptive's tag, kept only so a copy left in any page is found and taken out.
 *
 * For every HTML page, in every language:
 *   1. Raptive's head tag (TAG below), inline in <head>, exactly as Raptive sent it (data-cfasync="false" keeps
 *      Rocket Loader off it), right after <meta charset> so the charset stays in the first 1024 bytes.
 *   2. the old `<script src="/ads.js" defer></script>` removed.
 *   3. no health-directed-treatment tag on any page (taken off every page 2026-12-06): one left in a page is removed.
 *
 * Idempotent. fix-nav.js calls stamp() on every page; the language builds copy the English head, tag included.
 *
 * Usage: node scripts/raptive.js           stamp every page
 *        node scripts/raptive.js --check   change nothing; exit 1 if any page is wrong (tag missing, twice or altered;
 *                                          a health tag left; AdSense left)
 */
const fs = require("fs");
const path = require("path");

const TAG = `<!-- Raptive Head Tag Manual --><script data-no-optimize="1" data-cfasync="false">(function(w, d) { w.adthrive = w.adthrive || {}; w.adthrive.cmd = w.adthrive.cmd || []; w.adthrive.plugin = 'adthrive-ads-manual'; w.adthrive.host = 'ads.adthrive.com'; var s = d.createElement('script'); s.async = true; s.referrerpolicy='no-referrer-when-downgrade'; s.src = 'https://' + w.adthrive.host + '/sites/6ae0f40dc893d31cf2e0eb8c/ads.min.js?referrer=' + w.encodeURIComponent(w.location.href) + '&cb=' + (Math.floor(Math.random() * 100) + 1); var n = d.getElementsByTagName('script')[0]; n.parentNode.insertBefore(s, n);})(window, document);</script><!-- End of Raptive Head Tag -->`;
const HEALTH = /\r?\n?[ \t]*<meta name="health-directed-treatment" content="true">/g; // no page carries it
const ADS_JS = /<script src="\/ads\.js"[^>]*><\/script>/g;

const count = (s, sub) => s.split(sub).length - 1;

// one page's HTML → the HTML it should be. rel = its path from the site root ("es/big-book/page-1/index.html").
function stamp(html, rel) {
  let out = html.replace(ADS_JS, "");
  out = out.replace(HEALTH, "");
  // no ads: Raptive's tag (any copy, altered or not) comes out with the line it sat on
  out = out.replace(/\r?\n?[ \t]*<!-- Raptive Head Tag Manual -->[\s\S]*?<!-- End of Raptive Head Tag -->/g, "");
  return out;
}

// what's wrong with a page, or [] if nothing
function problems(html, rel) {
  const p = [];
  if (/adthrive/.test(html)) p.push("Raptive ad code left (no ads since 2026-12-14)");
  if (/health-directed-treatment/.test(html)) p.push("a health tag left");
  if (/ads\.js|adsbygoogle|pagead|googlesyndication/.test(html)) p.push("AdSense left");
  return p;
}

module.exports = { TAG, stamp, problems };

if (require.main === module) {
  const ROOT = path.join(__dirname, "..");
  const SKIP_DIRS = new Set(["node_modules", ".git", "functions", "scripts", "tests", "assets", "data", "grok-handoff", "i18n", "dist"]);
  const SKIP_FILES = new Set(["googlee7fbd843aaac14fe.html"]); // Search Console's token file, not a page
  const pages = [];
  (function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      if (SKIP_DIRS.has(name)) continue;
      const p = path.join(dir, name);
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      if (name.endsWith(".html") && !SKIP_FILES.has(name)) pages.push(p);
    }
  })(ROOT);
  const CHECK = process.argv.includes("--check");
  let changed = 0, bad = 0;
  for (const file of pages) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const html = fs.readFileSync(file, "utf8");
    if (CHECK) {
      const p = problems(html, rel);
      if (p.length) { bad++; if (bad <= 20) console.log(`  ${rel}: ${p.join("; ")}`); }
      continue;
    }
    const out = stamp(html, rel);
    if (out !== html) { fs.writeFileSync(file, out); changed++; }
  }
  console.log(`raptive: ${pages.length} pages; ` +
    (CHECK ? `${bad} wrong` : `${changed} changed`));
  if (CHECK && bad) process.exit(1);
}
