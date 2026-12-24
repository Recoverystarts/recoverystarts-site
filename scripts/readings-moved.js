#!/usr/bin/env node
/**
 * readings-moved.js — the reading pages left recoverystarts.com; it is the meeting finder only.
 * _redirects sends every old reading address to the maps chooser (/, /<lang>/) with a 301 (maps only, 2026-12-17), and
 * no page here links to a reading page or to 12stepreflections.com.
 *
 * ROOTS: the reading folders, in English at /<root>/ and in every language at /<lang>/<root>/.
 *
 *   node scripts/readings-moved.js <dir>   (pages-dist.sh runs it on dist/; fix-nav.js runs rewrite() on each page)
 *     A "reading link" goes to a reading page (relative or on recoverystarts.com) or to 12stepreflections.com.
 *     - a menu or footer item (<li>) whose link is a reading link comes off, with its submenu; a footer column left
 *       with no items comes off too
 *     - a door card, button or text link that is a reading link comes off; the home's "readings" section comes off,
 *       and the doors section when one door or none is left
 *     - a section that only says the readings exist (crisis-box with a reading link) comes off
 *     - a Big Book SearchAction in structured data comes off
 *     - any other reading link keeps its text and loses the link
 *     - sitemap <url> entries for a reading address are dropped
 *     - the reading folders themselves are removed from <dir>, if any came back
 */
const fs = require("fs");
const path = require("path");

const ROOTS = [
  "12-concepts", "12-steps", "12-traditions", "aa-history", "aa-info", "aa-questions",
  "big-book", "daily-reflection", "daily-tradition", "start-here", "steps",
];
const LANGS = ["ar", "de", "es", "fa", "fr", "he", "hi", "ja", "nl", "pl", "pt", "ru", "sv", "tr", "it", "da", "nb", "fi"];

const ALT = ROOTS.join("|");
const LANG = `(?:(?:${LANGS.join("|")})/)?`;
const END = `(?=[/"'\\s<?#)\\]]|$)`;
// a path on this site that is a reading address: /<root>… or /<lang>/<root>…
const isReadingPath = (p) => new RegExp(`^/${LANG}(?:${ALT})${END}`).test(p);
const READING_HREF = `(?:(?:https?://(?:www\\.)?recoverystarts\\.com)?/${LANG}(?:${ALT})${END}|https?://(?:www\\.)?12stepreflections\\.com)[^"']*`;
const isReadingHref = (h) => new RegExp(`^${READING_HREF}$`).test(h);
const A_READING = `<a\\s[^>]*href=["']${READING_HREF}["'][^>]*>`;
const LINK = new RegExp(`${A_READING}([\\s\\S]*?)</a>`, "g");
// a whole door card, button or text link to a reading page, with its line's indent
const BLOCK_LINK = new RegExp(`[ \\t]*<a\\s(?=[^>]*class=["'][^"']*\\b(?:door-card|btn|text-link)\\b)[^>]*href=["']${READING_HREF}["'][^>]*>[\\s\\S]*?</a>[ \\t]*(?:\\r?\\n)?`, "g");
const SECTION = /[ \t]*<section\b[^>]*>[\s\S]*?<\/section>[ \t]*(?:\r?\n)?/g;
const SEARCH_ACTION = new RegExp(`,"potentialAction":\\{"@type":"SearchAction","target":\\{"@type":"EntryPoint","urlTemplate":"${READING_HREF}"\\},"query-input":"[^"]*"\\}`, "g");
const SITEMAP_URL = new RegExp(`\\s*<url>\\s*<loc>https?://(?:www\\.)?recoverystarts\\.com/${LANG}(?:${ALT})${END}[\\s\\S]*?</url>`, "g");

// remove every <li> (with what it holds) whose own first link, before any nested list, is a reading link
function dropItems(html) {
  let out = html, from = 0;
  for (;;) {
    const re = /<li[\s>]/g;
    re.lastIndex = from;
    const m = re.exec(out);
    if (!m) return out;
    const start = m.index;
    const tag = /<li[\s>]|<\/li>/g;
    tag.lastIndex = start + 3;
    let depth = 1, end = -1, t;
    while ((t = tag.exec(out))) {
      depth += t[0] === "</li>" ? -1 : 1;
      if (!depth) { end = t.index + 5; break; }
    }
    if (end < 0) return out;
    const own = out.slice(start, end).split(/<ul[\s>]/)[0];
    const a = own.match(/<a\s[^>]*href=["']([^"']*)["']/);
    if (a && isReadingHref(a[1])) {
      // an item on its own line takes the line with it
      let s = start, e = end;
      while (s > 0 && /[ \t]/.test(out[s - 1])) s--;
      const nl = out.slice(e).match(/^[ \t]*\r?\n/);
      if ((s === 0 || out[s - 1] === "\n") && nl) e += nl[0].length;
      else s = start;
      out = out.slice(0, s) + out.slice(e);
      from = s;
    } else from = start + 3;
  }
}

function rewrite(text, file) {
  let out = text;
  if (/sitemap[^/]*\.xml$/.test(file)) out = out.replace(SITEMAP_URL, "");
  if (/\.html?$/.test(file)) {
    out = out.replace(SEARCH_ACTION, "");
    out = dropItems(out);
    out = out.replace(/[ \t]*<div><h4>[^<]*<\/h4><ul class="footer-links"><\/ul><\/div>[ \t]*(?:\r?\n)?/g, "");
    out = out.replace(SECTION, (s) => {
      if (/^\s*<section\b[^>]*\bid=["']readings["']/.test(s)) return "";
      if (/class=["'][^"']*\bcrisis-box\b/.test(s) && new RegExp(A_READING).test(s)) return "";
      if (/^\s*<section\b[^>]*\bid=["']doors["']/.test(s)) {
        const kept = s.replace(BLOCK_LINK, "");
        return (kept.match(/class=["']door-card\b/g) || []).length > 1 ? kept : "";
      }
      return s;
    });
    out = out.replace(BLOCK_LINK, "");
    out = out.replace(LINK, "$1");
  }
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
    if (!/\.(html?|xml)$/.test(f)) continue;
    const before = fs.readFileSync(f, "utf8"), after = rewrite(before, f);
    if (after !== before) { fs.writeFileSync(f, after); changed++; }
  }
  console.log(`readings-moved: ${removed} reading folder(s) removed, reading links taken off ${changed} file(s)`);
}

module.exports = { ROOTS, LANGS, isReadingPath, rewrite };
