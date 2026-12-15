#!/usr/bin/env node
/**
 * adsense.js — Google AdSense's Auto ads tag (publisher ca-pub-9748639819382646) on every page. Raptive ended
 *   2026-12-14; its tag is kept below only so a copy left in any page is found and taken out.
 *
 * For every HTML page, in every language:
 *   1. TAG below, once, in <head>, on the line after <meta charset>. It is Google's own tag
 *      (support.google.com/adsense/answer/9274516) with one attribute added: data-overlays="bottom" is Google's
 *      parameter for anchor ads at the bottom of the screen only (support.google.com/adsense/answer/7478225). Nothing
 *      else goes on it: Google's script writes a console warning for an attribute it doesn't know (it did for
 *      Cloudflare's data-cfasync; Rocket Loader is off on this zone). The meeting maps print the same bytes
 *      (meeting-finder server/adsense.mjs).
 *   2. ROOM below, on the same line: room at the foot of the page for the anchor bar, there from the first paint so
 *      nothing moves when the bar arrives. An anchor ad lies over the page (Google: "Overlay ads are placed over a
 *      page's content without affecting its layout"), so this is only so the last lines of the footer can be scrolled
 *      clear of it. It rides with the tag, not in style.css, so a page without the tag has no empty band.
 *   3. a not-found page (404.html, in every language) carries neither.
 *   4. Raptive's tag and the old `<script src="/ads.js" defer></script>` removed.
 *   5. no health-directed-treatment tag on any page (taken off every page 2026-12-06): one left in a page is removed.
 *
 * Which formats show (anchor bar, vignettes, in-page ads), blocked categories, the consent message and excluded areas
 * are settings in the AdSense account, not code.
 * Preview copies on *.pages.dev don't load the tag (_headers).
 *
 * Idempotent. fix-nav.js calls stamp() on every page; the language builds copy the English head, tag included.
 *
 * Usage: node scripts/adsense.js           stamp every page
 *        node scripts/adsense.js --check   change nothing; exit 1 if any page is wrong (tag missing, twice or altered;
 *                                          a tag on a not-found page; Raptive, /ads.js or a health tag left)
 */
const fs = require("fs");
const path = require("path");

const CLIENT = "ca-pub-9748639819382646";
const TAG = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}" data-overlays="bottom" crossorigin="anonymous"></script>`;
const ROOM = `<style data-ad-room>body{padding-bottom:calc(100px + env(safe-area-inset-bottom,0px))}</style>`;
const STAMP = TAG + ROOM;
// any copy of the loader and its room, altered or not, with the line it sits on
const ANY_TAG = /\r?\n?[ \t]*<script\b[^>]*\bsrc="[^"]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^"]*"[^>]*><\/script>(?:<style data-ad-room>[^<]*<\/style>)?/g;
const ANY_ROOM = /<style data-ad-room>[^<]*<\/style>/g;
const RAPTIVE = /\r?\n?[ \t]*<!-- Raptive Head Tag Manual -->[\s\S]*?<!-- End of Raptive Head Tag -->/g; // gone 2026-12-14
const HEALTH = /\r?\n?[ \t]*<meta name="health-directed-treatment" content="true">/g; // no page carries it
const ADS_JS = /<script src="\/ads\.js"[^>]*><\/script>/g;
const CHARSET = /^([ \t]*)<meta charset="[^"]*">(\r?\n)/im;
// a page that answers "not found" shows no ads
const noAds = (rel) => /(^|\/)404\.html$/.test(rel);

const count = (s, sub) => s.split(sub).length - 1;

// one page's HTML → the HTML it should be. rel = its path from the site root ("es/about/index.html").
function stamp(html, rel) {
  let out = html.replace(ADS_JS, "").replace(HEALTH, "").replace(RAPTIVE, "");
  if (noAds(rel)) return out.replace(ANY_TAG, "").replace(ANY_ROOM, "");
  if (count(out, STAMP) === 1 && count(out, "adsbygoogle") === 1 && count(out, "data-ad-room") === 1) return out; // already right
  out = out.replace(ANY_TAG, "").replace(ANY_ROOM, "");
  return out.replace(CHARSET, (m, indent, nl) => `${m}${indent}${STAMP}${nl}`);
}

// what's wrong with a page, or [] if nothing
function problems(html, rel) {
  const p = [];
  if (/adthrive/.test(html)) p.push("Raptive ad code left (ended 2026-12-14)");
  if (/health-directed-treatment/.test(html)) p.push("a health tag left");
  if (ADS_JS.test(html)) p.push("the old /ads.js loader left");
  ADS_JS.lastIndex = 0;
  const n = count(html, STAMP), any = count(html, "adsbygoogle"), room = count(html, "data-ad-room");
  if (noAds(rel)) { if (any || room) p.push("an ad tag on a not-found page"); return p; }
  if (n === 0) p.push(any ? "the AdSense tag is altered, or its room is missing" : "the AdSense tag is missing");
  else if (n > 1 || any > 1 || room > 1) p.push("the AdSense tag is there twice");
  else if (html.indexOf(TAG) > html.search(/<\/head>/i)) p.push("the AdSense tag is outside <head>");
  return p;
}

module.exports = { TAG, ROOM, CLIENT, stamp, problems };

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
  console.log(`adsense: ${pages.length} pages; ` +
    (CHECK ? `${bad} wrong` : `${changed} changed`));
  if (CHECK && bad) process.exit(1);
}
